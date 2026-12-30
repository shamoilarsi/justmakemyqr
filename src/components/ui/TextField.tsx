import { useId } from "react";

interface TextFieldProps {
  label: string;
  value: string;
  type?: "text" | "url" | "email" | "tel" | "password" | "datetime-local" | "textarea";
  placeholder?: string;
  onChange: (value: string) => void;
}

const BOX =
  "w-full rounded-md border border-line bg-panel px-3 py-2.5 text-base outline-none placeholder:text-soft/70 focus:border-ink";

export default function TextField({
  label,
  value,
  type = "text",
  placeholder,
  onChange,
}: TextFieldProps) {
  const id = useId();
  const shared = {
    id,
    value,
    placeholder,
    className: BOX,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => onChange(event.target.value),
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {type === "textarea" ? (
        <textarea rows={3} {...shared} />
      ) : (
        <input type={type} autoComplete="off" {...shared} />
      )}
    </div>
  );
}
