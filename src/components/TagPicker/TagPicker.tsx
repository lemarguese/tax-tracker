import './TagPicker.scss';
import type { CSSProperties } from "react";
import { PRESET_TAGS } from "../../utils/customer.ts";
import { getTagStyle } from "../../utils/tax.ts";

export interface TagColor {
  bg: string;
  text: string;
  border: string;
}

export interface TagPickerProps {
  value: string[];
  onChange: (tags: string[]) => void;
  /** Preset options. Defaults to the TLC PRESET_TAGS so existing usages keep working. */
  options?: readonly string[];
  /** Optional color per tag (e.g. getTagStyle). Without it the picker looks exactly as before. */
  getColor?: (tag: string) => TagColor;
}

function TagPicker ({ value, onChange, options = PRESET_TAGS, getColor = getTagStyle }: TagPickerProps) {
  const toggle = (t: string) =>
    onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t]);

  const all = [...options, ...value.filter((t) => !options.includes(t))];

  return (
    <div className="tag-picker">
      <div className="tag-picker__options" role="group" aria-label="Tags">
        {all.map((t) => {
          const on = value.includes(t);
          const color = getColor?.(t);
          const style = color
            ? ({ "--tag-bg": color.bg, "--tag-text": color.text, "--tag-border": color.border } as CSSProperties)
            : undefined;

          return (
            <button
              type="button"
              key={t}
              className={`tag-toggle ${color ? "has-color" : ""} ${on ? "is-on" : ""}`}
              style={style}
              aria-pressed={on}
              onClick={() => toggle(t)}
            >
              {/* dot when off, check when on: selection isn't shown by color alone */}
              {color && <span className="tag-toggle__mark" aria-hidden="true">{on ? "✓" : ""}</span>}
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TagPicker;
