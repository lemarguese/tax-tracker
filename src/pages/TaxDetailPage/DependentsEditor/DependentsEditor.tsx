import './DependentsEditor.scss';

import { MAX_DEPENDENTS, newId, RELATION_LABELS } from "../../../utils/tax.ts";
import type { Dependent, DependentRelation } from "../../../types/tax.ts";

export interface DependentsEditorProps {
  value: Dependent[];
  onChange: (next: Dependent[]) => void;
  errors?: Record<string, string>;
}

function DependentsEditor ({ value, onChange, errors = {} }: DependentsEditorProps) {
  const full = value.length >= MAX_DEPENDENTS;
  const hasSpouse = value.some((d) => d.relation === "spouse");

  const add = (relation: DependentRelation) => {
    if (full) return;
    onChange([...value, { id: newId(), relation, name: "" }]);
  };
  const patch = (id: string, p: Partial<Dependent>) =>
    onChange(value.map((d) => (d.id === id ? { ...d, ...p } : d)));
  const remove = (id: string) => onChange(value.filter((d) => d.id !== id));

  return (
    <div className="deps">
      <div className="deps__bar">
        <span className={`deps__count ${full ? "is-full" : ""}`}>
          {value.length} / {MAX_DEPENDENTS} people
        </span>
        <div className="deps__add">
          <button type="button" className="btn btn--small" disabled={full || hasSpouse}
                  onClick={() => add("spouse")}>+ Spouse
          </button>
          <button type="button" className="btn btn--small" disabled={full}
                  onClick={() => add("child")}>+ Child
          </button>
          <button type="button" className="btn btn--small" disabled={full}
                  onClick={() => add("sibling")}>+ Parent
          </button>
          <button type="button" className="btn btn--small" disabled={full}
                  onClick={() => add("sibling")}>+ Sibling
          </button>
          <button type="button" className="btn btn--small" disabled={full}
                  onClick={() => add("foster_child")}>+ Foster Child
          </button>
          <button type="button" className="btn btn--small" disabled={full}
                  onClick={() => add("cousin")}>+ Cousin
          </button>
          <button type="button" className="btn btn--small" disabled={full}
                  onClick={() => add("other")}>+ Other
          </button>
        </div>
      </div>

      {value.length === 0 ? (
        <p className="deps__empty">No spouse, children or siblings added yet.</p>
      ) : (
        <ul className="deps__list">
          {value.map((d, i) => (
            <li className="deps__row" key={d.id}>
              <select
                className="select"
                aria-label={`Relation for person ${i + 1}`}
                value={d.relation}
                onChange={(e) => patch(d.id, { relation: e.target.value as DependentRelation })}
              >
                {(Object.keys(RELATION_LABELS) as DependentRelation[]).map((r) => (
                  <option key={r} value={r} disabled={r === "spouse" && hasSpouse && d.relation !== "spouse"}>
                    {RELATION_LABELS[r]}
                  </option>
                ))}
              </select>
              <div className="deps__name">
                <input
                  className={`input ${errors[d.id] ? "is-invalid" : ""}`}
                  aria-label={`Name for person ${i + 1}`}
                  placeholder="Full name"
                  value={d.name}
                  onChange={(e) => patch(d.id, { name: e.target.value })}
                />
                {errors[d.id] && <span className="field__error">{errors[d.id]}</span>}
              </div>
              <input
                className="input deps__age"
                type="number"
                min={0}
                max={120}
                inputMode="numeric"
                aria-label={`Age for person ${i + 1}`}
                placeholder="Age"
                value={d.age ?? ""}
                onChange={(e) => patch(d.id, { age: e.target.value === "" ? undefined : Number(e.target.value) })}
              />
              <button type="button" className="icon-btn" aria-label={`Remove person ${i + 1}`}
                      onClick={() => remove(d.id)}>×
              </button>
            </li>
          ))}
        </ul>
      )}
      {full && <p className="deps__hint">Maximum of {MAX_DEPENDENTS} people reached.</p>}
    </div>
  );
}

export default DependentsEditor;
