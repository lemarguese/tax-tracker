import "./TaxCustomerForm.scss";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  MARITAL_STATUSES,
  REPORT_YEARS,
  type MaritalStatus,
  type TaxCustomer,
  type TaxCustomerInput,
  type TaxFormPayload,
} from "../../../types/tax.ts";
import {
  buildTaxFormData,
  emptyTaxInput,
  isValidEmail,
  MARITAL_LABELS,
  REPORT_ACCEPT,
  REPORT_MAX_MB,
  TAX_TAGS,
  toTaxInput,
} from "../../../utils/tax.ts";
import FileDragger from "../../../components/FileDragger/FileDragger.tsx";
import TagPicker from "../../../components/TagPicker/TagPicker.tsx";
import DependentsEditor from "../../TaxDetailPage/DependentsEditor/DependentsEditor.tsx";

export interface TaxCustomerFormProps {
  initial: TaxCustomer | null;
  /** May return a promise. If it rejects, the message is shown inside the form and the form stays open. */
  onSave: (payload: TaxFormPayload) => void | Promise<void>;
  onClose: () => void;
}

function Field ({ label, error, hint, children }: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}

function TaxCustomerForm ({ initial, onSave, onClose }: TaxCustomerFormProps) {
  const [form, setForm] = useState<TaxCustomerInput>(initial ? toTaxInput(initial) : emptyTaxInput());
  const [files, setFiles] = useState<TaxFormPayload["files"]>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !saving && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const set = <K extends keyof TaxCustomerInput> (key: K, value: TaxCustomerInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setFile = (year: string, file: File | null) => {
    setFiles((prev) => {
      const next = { ...prev };
      if (file) next[year] = file;
      else delete next[year];
      return next;
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (form.email && !isValidEmail(form.email.trim())) e.email = "Enter a valid email";
    if (form.phone && form.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a 10-digit phone number";
    form.dependents.forEach((d) => {
      if (!d.name.trim()) e[d.id] = "Name is required";
    });
    return e;
  };

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (saving) return;

    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      // wait for the error state to render, then focus the first invalid field
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".modal .is-invalid")?.focus());
      return;
    }

    const data: TaxCustomerInput = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.replace(/\D/g, ""),
      dmvId: form.dmvId.trim(),
      docNumber: form.docNumber.trim(),
      dependents: form.dependents.map((d) => ({ ...d, name: d.name.trim() })),
    };

    setSaving(true);
    setSubmitError(null);
    try {
      await onSave({ data, files, formData: buildTaxFormData(data, files) });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cls = (key: string) => `input ${errors[key] ? "is-invalid" : ""}`;

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="tax-form-title"
         onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <form className="modal__panel modal__panel--lg" onSubmit={submit} noValidate>
        <header className="modal__head">
          <h2 id="tax-form-title" className="modal__title">
            {initial ? "Edit tax customer" : "Add tax customer"}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close" disabled={saving} onClick={onClose}>×</button>
        </header>

        <div className="modal__body">
          <section className="form-section">
            <h3 className="form-section__title">Personal</h3>
            <div className="form-grid">
              <Field label="Name *" error={errors.name}>
                <input className={cls("name")} autoFocus value={form.name}
                       onChange={(e) => set("name", e.target.value)} placeholder="Full name"/>
              </Field>
              <Field label="Marital status">
                <select className="select" value={form.marital}
                        onChange={(e) => set("marital", e.target.value as MaritalStatus)}>
                  {MARITAL_STATUSES.map((m) => <option key={m} value={m}>{MARITAL_LABELS[m]}</option>)}
                </select>
              </Field>
              <Field label="Email" error={errors.email}>
                <input className={cls("email")} type="email" value={form.email}
                       onChange={(e) => set("email", e.target.value)} placeholder="name@example.com"/>
              </Field>
              <Field label="Phone" error={errors.phone}>
                <input className={cls("phone")} type="tel" value={form.phone}
                       onChange={(e) => set("phone", e.target.value)} placeholder="(917) 555-0142"/>
              </Field>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Identification</h3>
            <div className="form-grid">
              <Field label="DMV ID">
                <input className="input input--mono" value={form.dmvId}
                       onChange={(e) => set("dmvId", e.target.value)} placeholder="000 000 000"/>
              </Field>
              <Field label="Doc # (back of DMV ID)">
                <input className="input input--mono" value={form.docNumber}
                       onChange={(e) => set("docNumber", e.target.value)} placeholder="Document number"/>
              </Field>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Tax reports</h3>
            <div className="reports-form">
              {REPORT_YEARS.map((y) => {
                const r = form.reports.find(r => `${r.year}` === y);

                const existing = r ? r.url
                  ? { name: `${r.year}` || "Attached file", url: r.url }
                  : null : null;

                return (
                  <div className="reports-form__item" key={y}>
                    <div className="reports-form__head">
                      <span className="reports-form__year">{y}</span>
                    </div>
                    <FileDragger
                      label={`Upload ${y} tax return`}
                      file={files[y] ?? null}
                      existing={existing}
                      accept={REPORT_ACCEPT}
                      maxSizeMB={REPORT_MAX_MB}
                      disabled={saving}
                      onChange={(f) => setFile(y, f)}
                    />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Household</h3>
            <DependentsEditor value={form.dependents} onChange={(d) => set("dependents", d)} errors={errors}/>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Tags</h3>
            <TagPicker value={form.tags} onChange={(t) => set("tags", t)} options={TAX_TAGS}/>
          </section>
        </div>

        <footer className="modal__foot">
          {submitError && <div className="form-alert" role="alert">{submitError}</div>}
          <button type="button" className="btn" disabled={saving} onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? "Saving…" : initial ? "Save changes" : "Add customer"}
          </button>
        </footer>
      </form>
    </div>
  );
}

export default TaxCustomerForm;
