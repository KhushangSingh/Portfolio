import { useEffect, useId, useRef, useState } from 'react';

const surface = 'border-black/10 bg-[#fbfaf8] text-neutral-900 dark:border-white/15 dark:bg-[#17171d] dark:text-white';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5e1a]';

export function StudioConfirmation({ request, onDismiss }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const confirmed = useRef(false);
  const [typedConfirmation, setTypedConfirmation] = useState('');
  const titleId = useId();
  const descriptionId = useId();
  const warningId = useId();
  const inputId = useId();
  const canConfirm = typedConfirmation.trim() === request.phrase;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    cancelRef.current.focus();
    return () => {
      dialog.close();
      const returnFocus = !confirmed.current && request.opener?.isConnected
        ? request.opener
        : request.fallback || request.opener;
      if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    };
  }, [request]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={`${descriptionId} ${warningId}`}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border p-0 font-sans shadow-2xl backdrop:bg-black/55 ${surface}`}
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <form className="p-5 sm:p-6" onSubmit={(event) => {
        event.preventDefault();
        if (!canConfirm || confirmed.current) return;
        confirmed.current = true;
        onDismiss();
        request.confirm();
      }}>
        <h2 id={titleId} className="text-xl font-bold tracking-tight">{request.title}</h2>
        <p id={descriptionId} className="mt-2 text-sm leading-relaxed text-neutral-600 [overflow-wrap:anywhere] dark:text-neutral-300">
          {request.description}
        </p>
        <p id={warningId} className="mt-3 rounded-lg bg-red-600/10 px-3 py-2 text-sm font-semibold text-red-800 dark:text-red-300">
          This action can’t be undone.
        </p>
        <div className="mt-4 space-y-2">
          <label htmlFor={inputId} className="block text-sm font-medium">
            Type <code className="font-semibold">{request.phrase}</code> to confirm.
          </label>
          <input
            id={inputId}
            type="text"
            value={typedConfirmation}
            onChange={(event) => setTypedConfirmation(event.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className={`min-h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-base dark:border-white/20 dark:bg-black/25 ${focus}`}
          />
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button ref={cancelRef} type="button" onClick={onDismiss}
            className={`min-h-11 rounded-lg border border-black/15 px-4 text-sm font-semibold hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10 ${focus}`}>
            Cancel
          </button>
          <button type="submit" disabled={!canConfirm}
            className={`min-h-11 rounded-lg bg-[#b91c1c] px-4 text-sm font-semibold text-white enabled:hover:bg-[#991b1b] disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}>
            {request.confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function StudioToast({ notice, onDismiss }) {
  useEffect(() => {
    if (!notice || notice.error) return;
    const timeout = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timeout);
  }, [notice, onDismiss]);

  return (
    <>
      <div className="sr-only" role="status" aria-atomic="true">{notice && !notice.error ? notice.text : ''}</div>
      <div className="sr-only" role="alert" aria-atomic="true">{notice?.error ? notice.text : ''}</div>
      {notice && (
        <div className={`fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-50 flex items-center gap-4 rounded-xl border px-4 py-3 font-sans shadow-xl sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-[24rem] ${surface}`}>
          <p aria-hidden="true" className="flex-1 text-sm font-medium [overflow-wrap:anywhere]">{notice.text}</p>
          <button type="button" onClick={onDismiss}
            className={`min-h-9 shrink-0 rounded-md px-2 text-xs font-semibold text-neutral-600 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10 ${focus}`}>
            Dismiss
          </button>
        </div>
      )}
    </>
  );
}
