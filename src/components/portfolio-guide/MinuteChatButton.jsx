import { mascotName } from './mascotIdentity';

export function ClockPortrait() {
  return (
    <img className="clock-guide-portrait" src="/images/miss-minutes-face.webp" alt="" aria-hidden="true" />
  );
}

export default function MinuteChatButton() {
  return (
    <button
      className="minute-chat-button"
      type="button"
      aria-label={`Chat with ${mascotName}`}
      aria-haspopup="dialog"
      aria-controls="clock-guide-dialog"
      onClick={(event) => window.dispatchEvent(new CustomEvent('portfolio-minute-open', { detail: event.currentTarget }))}
    >
      <ClockPortrait />
    </button>
  );
}
