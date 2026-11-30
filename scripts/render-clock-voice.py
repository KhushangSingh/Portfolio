"""Render the clock guide's audio and matching mouth cues with Kokoro ONNX 0.6+."""
import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path

import onnxruntime as ort
from kokoro_onnx import Kokoro


# These indices match the mouth poses in clockVisemes.js.
VISEMES = {
    1: "pbm",
    2: "fv",
    3: "ieɪɛɨyɯjᵻ",
    4: "oɔʊuʉwøœ",
    5: "aæɑɒʌɐ",
    6: "lɫθð",
    7: "szʃʒʧʤʦʣɕʑʂʐ",
}
VISEME_BY_PHONE = {phone: shape for shape, phones in VISEMES.items() for phone in phones}


def read_narration(source):
    exports = """
import { lines } from './minuteNarration.js';
import { ownerPronunciation } from './mascotIdentity.js';
process.stdout.write(JSON.stringify({ lines, ownerPronunciation }));
"""
    data = subprocess.check_output(
        ["node", "--input-type=module", "-e", exports], cwd=source
    )
    return json.loads(data)


def with_pronunciations(speaker, text, pronunciation):
    replacements = [
        ("Khushang", "Carson", pronunciation["firstNamePhonemes"]),
        ("Singh", "Bennett", pronunciation["lastNamePhonemes"]),
    ]
    marked_text = text
    for name, placeholder, _ in replacements:
        marked_text = re.sub(rf"\b{name}\b", placeholder, marked_text)

    phonemize = speaker.tokenizer.phonemize
    phones = phonemize(marked_text, "en-us")
    for name, placeholder, phonemes in replacements:
        placeholder_phones = phonemize(placeholder, "en-us")
        count = len(re.findall(rf"\b{name}\b", text))
        if phones.count(placeholder_phones) != count:
            raise ValueError(f"Could not verify pronunciation for {name} in {text!r}")
        phones = phones.replace(placeholder_phones, phonemes)
    if speaker.tokenizer.known(phones) != phones:
        raise ValueError(f"Unsupported phoneme in {phones!r}")
    return phones


def make_cues(timings, duration_ms):
    cues = []
    shapes = []
    for entry in timings:
        phone = entry.phoneme
        fallback = 0 if not phone.isalpha() else 8
        if phone in "ˈˌ":
            shapes.append(None)
        elif phone in "ːˑ̃":
            shapes.append(shapes[-1] if shapes else None)
        else:
            shapes.append(VISEME_BY_PHONE.get(phone, fallback))

    following = 0
    for index in range(len(shapes) - 1, -1, -1):
        if shapes[index] is None:
            shapes[index] = following
        following = shapes[index]

    def span_until(end, shape):
        end = min(duration_ms, round(end))
        previous = cues[-2] if cues else 0
        if end <= previous:
            return
        if cues and cues[-1] == shape:
            cues[-2] = end
        else:
            cues.extend((end, shape))

    for entry, shape in zip(timings, shapes):
        span_until(entry.start * 1000, 0)
        span_until(entry.end * 1000, shape)
    span_until(duration_ms, 0)
    if len(cues) < 4:
        raise ValueError("The voice model did not return usable timings")
    return cues


def store_mp3(ffmpeg, destination, samples, rate):
    subprocess.run(
        [
            ffmpeg, "-v", "error", "-y", "-f", "f32le", "-ar", str(rate), "-ac", "1",
            "-i", "pipe:0", "-af", "loudnorm=I=-19:TP=-3:LRA=9",
            "-ar", str(rate), "-ac", "1", "-c:a", "libmp3lame", "-b:a", "56k",
            str(destination),
        ],
        input=samples.astype("<f4").tobytes(),
        check=True,
    )
    decoded = subprocess.check_output(
        [ffmpeg, "-v", "error", "-i", str(destination), "-f", "f32le", "-ac", "1", "pipe:1"]
    )
    if abs(len(decoded) // 4 - len(samples)) > rate * 0.025:
        raise ValueError(f"{destination.name} drifted more than 25 ms during encoding")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", required=True, type=Path, help="Kokoro ONNX model with duration output")
    parser.add_argument("--voices", required=True, type=Path, help="Kokoro v1.0 voice pack with af_heart")
    parser.add_argument("--source", type=Path, default=Path("src/components/portfolio-guide"))
    parser.add_argument("--audio-dir", type=Path, default=Path("public/audio/minute"))
    parser.add_argument("--ffmpeg", default=shutil.which("ffmpeg"))
    args = parser.parse_args()
    if not args.ffmpeg:
        parser.error("FFmpeg is required. Supply --ffmpeg with its executable path.")

    data = read_narration(args.source.resolve())
    args.audio_dir.mkdir(parents=True, exist_ok=True)
    options = ort.SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(args.model), sess_options=options, providers=["CPUExecutionProvider"])
    speaker = Kokoro.from_session(session, voices_path=str(args.voices))
    if not speaker.has_timings:
        parser.error("This ONNX export does not expose phoneme durations.")

    all_cues = {}
    for key, text in data["lines"].items():
        phonemes = with_pronunciations(speaker, text, data["ownerPronunciation"])
        samples, rate, timings = speaker.create_timed(phonemes, voice="af_heart", speed=0.97, is_phonemes=True)
        duration_ms = round(1000 * len(samples) / rate)
        if any(entry.end > len(samples) / rate + 0.001 for entry in timings):
            raise ValueError(f"Timings extend beyond the source audio for {key}")
        all_cues[key] = make_cues(timings, duration_ms)
        store_mp3(args.ffmpeg, args.audio_dir / f"{key}.mp3", samples, rate)
        print(f"{key}: {duration_ms} ms, {len(all_cues[key]) // 2} poses", flush=True)

    cue_file = args.source / "clockVisemeTimings.json"
    cue_file.write_text(json.dumps(all_cues, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
