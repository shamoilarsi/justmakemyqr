import { CONTENT } from "@/constants/content";
import { Look } from "@/constants/looks";
import { ContentFields, ContentType } from "@/utils/payload";
import Choice, { ChoiceOption } from "../ui/Choice";
import Section from "../ui/Section";
import TextField from "../ui/TextField";
import Toggle from "../ui/Toggle";
import LookGallery from "./LookGallery";

const TYPES = Object.entries(CONTENT).map(([value, { label }]) => ({
  value,
  label,
})) as ChoiceOption<ContentType>[];

interface StartPanelProps {
  type: ContentType;
  fields: ContentFields;
  onType: (type: ContentType) => void;
  onField: (key: string, value: string) => void;
  onLook: (look: Look) => void;
}

export default function StartPanel({
  type,
  fields,
  onType,
  onField,
  onLook,
}: StartPanelProps) {
  return (
    <>
      <Section title="What should it open?">
        <Choice
          label="Content type"
          columns={5}
          value={type}
          options={TYPES}
          onChange={onType}
        />
        {CONTENT[type].fields.map(({ key, label, type: kind, options, placeholder }) => {
          const value = fields[key] ?? "";
          if (options) {
            return (
              <Choice
                key={key}
                label={label}
                columns={options.length}
                value={value || options[0].value}
                options={options}
                onChange={(next) => onField(key, next)}
              />
            );
          }
          if (kind === "toggle") {
            return (
              <Toggle
                key={key}
                label={label}
                checked={value === "true"}
                onChange={(next) => onField(key, String(next))}
              />
            );
          }
          return (
            <TextField
              key={key}
              label={label}
              type={kind}
              value={value}
              placeholder={placeholder}
              onChange={(next) => onField(key, next)}
            />
          );
        })}
      </Section>
      <Section
        title="Pick a look"
        hint="Every setting stays editable. Your own picture and logo are kept."
      >
        <LookGallery onPick={onLook} />
      </Section>
    </>
  );
}
