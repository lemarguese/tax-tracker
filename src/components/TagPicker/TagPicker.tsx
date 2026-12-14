import './TagPicker.scss';
import { PRESET_TAGS } from "../../utils/customer.ts";

export interface TagPickerProps {
  value: string[];
  onChange: (tags: string[]) => void;
  /** Preset options. Defaults to the TLC PRESET_TAGS so existing usages keep working. */
  options?: readonly string[];
}

function TagPicker ({ value, onChange, options = PRESET_TAGS }: TagPickerProps) {
  const toggle = (t: string) =>
    onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t]);

  const all = [...options, ...value.filter((t) => !options.includes(t))];

  return (
    <div className="tag-picker">
      <div className="tag-picker__options" role="group" aria-label="Tags">
        {all.map((t) => (
          <button
            type="button"
            key={t}
            className={`tag-toggle ${value.includes(t) ? "is-on" : ""}`}
            aria-pressed={value.includes(t)}
            onClick={() => toggle(t)}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TagPicker;
