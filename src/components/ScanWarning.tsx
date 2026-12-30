import { useEffect, useRef } from "react";

interface ScanWarningProps {
  /** What the person was about to do, such as "Download". */
  action: string;
  advice: string;
  onAnswer: (goAhead: boolean) => void;
}

/** Asks before saving a code that failed every scan test. */
export default function ScanWarning({ action, advice, onAnswer }: ScanWarningProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="scan-warning"
      onCancel={() => onAnswer(false)}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg bg-panel p-6 text-ink backdrop:bg-ink/60"
    >
      <h2 id="scan-warning" className="text-xl font-bold">
        This code didn’t scan
      </h2>
      <p className="mt-2">
        It failed all our scan tests, so phones may not read it. {advice}
      </p>
      <div className="mt-6 flex flex-wrap gap-2 font-bold">
        <button
          type="button"
          autoFocus
          onClick={() => onAnswer(false)}
          className="rounded-md bg-ink px-4 py-2.5 text-white hover:bg-[#2c2866]"
        >
          Keep editing
        </button>
        <button
          type="button"
          onClick={() => onAnswer(true)}
          className="rounded-md bg-mist px-4 py-2.5 hover:bg-line"
        >
          {action} anyway
        </button>
      </div>
    </dialog>
  );
}
