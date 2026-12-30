import { useId } from "react";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Turns the raw value into what people read, such as "45°". */
  format?: (value: number) => string;
  onChange: (value: number) => void;
}

export const percent = (value: number) => `${Math.round(value * 100)}%`;
export const degrees = (value: number) => `${value}°`;
export const moduleCount = (value: number) =>
  `${value} ${value === 1 ? "module" : "modules"}`;

export default function Slider({
  label,
  value,
  min,
  max,
  step = 0.01,
  format = percent,
  onChange,
}: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <output htmlFor={id} className="tabular-nums text-soft">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
