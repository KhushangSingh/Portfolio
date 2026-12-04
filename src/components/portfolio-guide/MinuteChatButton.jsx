import { mascotName } from './mascotIdentity';

export function ClockPortrait() {
  return (
    <span className="clock-guide-portrait" aria-hidden="true">
      <img src="/images/miss-minutes.webp" alt="" />
    </span>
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
