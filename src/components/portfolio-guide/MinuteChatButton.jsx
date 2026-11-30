import { mascotName } from './mascotIdentity';

export function ClockPortrait({ full = false }) {
  return (
    <svg className="clock-guide-portrait" viewBox={full ? '0 0 100 106' : '17 7 66 66'} aria-hidden="true">
      {full && (
        <g stroke="#2c160f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M42 68q-3 13-6 24m22-24q0 12 5 24" fill="none" />
          <path d="M38 90q-13-1-14 8h16v-7m21-1q13-1 14 8H59v-7" fill="var(--guide-orange)" />
          <path d="M24 47Q10 58 14 64m62-17q14 11 10 17" fill="none" />
          <path d="M11 59q5-4 9 3l-1 6q-6 4-9-1Zm78 0q-5-4-9 3l1 6q6 4 9-1Z" fill="#fff3d4" />
        </g>
      )}
      <circle cx="52" cy="41" r="31" fill="#b34219" stroke="#2c160f" strokeWidth="2" />
      <circle cx="49" cy="39" r="30" fill="var(--guide-orange)" stroke="#2c160f" strokeWidth="2" />
      <path d="M49 14v6m0 38v6M24 39h5m40 0h5M31 21l2 2m32 32 2 2m0-36-2 2M33 55l-2 2" fill="none" stroke="#2c160f" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="39.5" cy="35" rx="6.2" ry="10.4" fill="#fff3d4" stroke="#2c160f" strokeWidth="1.4" transform="rotate(-7 39.5 35)" />
      <ellipse cx="59" cy="36" rx="6.2" ry="9.2" fill="#fff3d4" stroke="#2c160f" strokeWidth="1.4" transform="rotate(5 59 36)" />
      <ellipse cx="40.3" cy="36" rx="3.1" ry="5.6" fill="#2c160f" />
      <ellipse cx="59.8" cy="37" rx="3.1" ry="5.6" fill="#2c160f" />
      <path d="m36.5 22 5.5-1m15 1 5 1" stroke="#2c160f" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="49" cy="41.5" r="1.9" fill="#2c160f" />
      <ellipse cx="34" cy="46" rx="2.5" ry="1.4" fill="#d04431" />
      <ellipse cx="64" cy="46" rx="2.5" ry="1.4" fill="#d04431" />
      <path d="M41.5 48q8 4 15-1c-2 9-12 9-15 1Z" fill="#2c160f" />
      <path d="M44 50q6 1.5 10-.6-2 4-10 .6Z" fill="#fff3d4" />
    </svg>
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
      <span>Chat with {mascotName}</span>
    </button>
  );
}
