import { ScanReport as Report } from "@/hooks/useScanTest";
import { SCAN_CONDITIONS } from "@/utils/scan";
import PixelIcon from "./ui/PixelIcon";

interface ScanReportProps {
  report: Report | null;
  /** Shown only when something fails. */
  advice: string;
}

export default function ScanReport({ report, advice }: ScanReportProps) {
  const passes = report ? Object.values(report).filter(Boolean).length : 0;
  const total = SCAN_CONDITIONS.length;
  const summary = !report
    ? "Testing…"
    : passes === total
      ? "Scans well"
      : passes
        ? "Scans, but not everywhere"
        : "Doesn’t scan yet";

  return (
    <div role="status" className="min-w-0 flex-1 basis-72 text-sm">
        <p>
          <strong className="text-base">{summary}</strong>
          {report && passes < total && <span className="ml-2">{advice}</span>}
        </p>
        <ul className="mt-1 flex gap-4">
          {SCAN_CONDITIONS.map(({ id, label }) => {
            const ok = report?.[id];
            return (
              <li
                key={id}
                className={`flex items-center gap-1.5 ${
                  !report ? "text-soft" : ok ? "text-good" : "text-bad"
                }`}
              >
                {report && (
                  <PixelIcon name={ok ? "check" : "cross"} className="size-3.5" />
                )}
                {label}
                {report && <span className="sr-only">{ok ? "passes" : "fails"}</span>}
              </li>
            );
          })}
        </ul>
    </div>
  );
}
