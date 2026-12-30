import { useEffect, useState } from "react";

const HEX = /^#[\da-f]{6}$/i;

export default function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  // Keeps half-typed codes in the box without passing them to the renderer.
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  return (
    <div>
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <div className="flex h-10 overflow-hidden rounded-md border border-line focus-within:border-ink">
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-12 shrink-0 cursor-pointer border-r border-line"
        />
        <input
          type="text"
          aria-label={`${label} hex code`}
          value={draft}
          spellCheck={false}
          maxLength={7}
          onChange={(event) => {
            setDraft(event.target.value);
            if (HEX.test(event.target.value)) onChange(event.target.value);
          }}
          onBlur={() => setDraft(value)}
          className="w-full min-w-0 px-2 text-sm uppercase tabular-nums outline-none"
        />
      </div>
    </div>
  );
}
