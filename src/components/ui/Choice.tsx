import { useId } from "react";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** Drawn above the label, or instead of it when `hideLabels` is set. */
  icon?: React.ReactNode;
}

interface ChoiceProps<T extends string> {
  label: string;
  value: T;
  options: ChoiceOption<T>[];
  columns: number;
  hideLabels?: boolean;
  onChange: (value: T) => void;
}

/** A radio group shown as tiles. */
export default function Choice<T extends string>({
  label,
  value,
  options,
  columns,
  hideLabels = false,
  onChange,
}: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <label
            key={option.value}
            title={option.label}
            className="relative flex min-h-10 flex-col items-center justify-center gap-1 rounded-md bg-mist px-0.5 py-2 text-center text-[0.8125rem] sm:text-sm leading-tight transition-colors hover:bg-line has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#5b2be0]"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.icon}
            <span className={hideLabels ? "sr-only" : ""}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
