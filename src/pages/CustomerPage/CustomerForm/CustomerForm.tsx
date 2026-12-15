import "./CustomerForm.scss";
import type { Customer, CustomerInput, FormErrors, TextKey } from "../../../types/customer.ts";
import { type ChangeEvent, type FormEvent, type InputHTMLAttributes, useEffect, useState } from "react";
import { EMPTY_INPUT, getTlcTagStyle } from "../../../utils/customer.ts";
import Field from "../../../components/Field/Field.tsx";
import TagPicker from "../../../components/TagPicker/TagPicker.tsx";

interface CustomerFormProps {
  initial: Customer | null;
  onSave: (data: CustomerInput) => void;
  onClose: () => void;
}

const validate = (data: CustomerInput): FormErrors => {
  const err: FormErrors = {};
  if (!data.firstName.trim()) err.firstName = "Enter a first name";
  if (!data.lastName.trim()) err.lastName = "Enter a last name";
  if (data.email && !/^\S+@\S+\.\S+$/.test(data.email.trim())) {
    err.email = "Enter a valid email, like name@example.com";
  }
  if (data.phone && data.phone.replace(/\D/g, "").length < 10) {
    err.phone = "Enter a 10-digit phone number";
  }
  return err;
};

function CustomerForm ({ initial, onSave, onClose }: CustomerFormProps) {
  const [data, setData] = useState<CustomerInput>(initial ?? EMPTY_INPUT);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k: TextKey) => (e: ChangeEvent<HTMLInputElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const err = validate(data);
    setErrors(err);
    if (Object.keys(err).length) {
      // wait for the error state to render, then focus the first invalid field
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".modal .is-invalid")?.focus());
      return;
    }
    onSave({
      ...data,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phone: data.phone.replace(/\D/g, ""),
      tlcLicenseNumber: data.tlcLicenseNumber.trim(),
      fhvLicenseNumber: data.fhvLicenseNumber.trim(),
    });
  };

  const input = (k: TextKey, { className = "", ...props }: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input
      className={`input ${className} ${errors[k] ? "is-invalid" : ""}`}
      aria-invalid={Boolean(errors[k])}
      value={data[k]}
      onChange={set(k)}
      {...props}
    />
  );

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-form-title"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form className="modal__panel customer-form" onSubmit={submit} noValidate>
        <header className="modal__head">
          <h2 className="modal__title" id="customer-form-title">
            {initial ? "Edit TLC customer" : "Add TLC customer"}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>×</button>
        </header>

        <div className="modal__body">
          <section className="form-section">
            <h3 className="form-section__title">Personal</h3>
            <div className="form-grid">
              <Field label="First name" error={errors.firstName}>{input("firstName", { autoFocus: true })}</Field>
              <Field label="Last name" error={errors.lastName}>{input("lastName")}</Field>
              <Field label="Phone" error={errors.phone}>
                {input("phone", { type: "tel", placeholder: "(718) 555-0100" })}
              </Field>
              <Field label="Email" error={errors.email}>
                {input("email", { type: "email", placeholder: "name@example.com" })}
              </Field>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Identification</h3>
            <div className="form-grid">
              <Field label="TLC license number" error={errors.tlcLicenseNumber}>
                {input("tlcLicenseNumber", { autoComplete: "off", className: "input--mono" })}
              </Field>
              <Field label="FHV License number" error={errors.fhvLicenseNumber}>
                {input("fhvLicenseNumber", { placeholder: "TX-2026-0007" })}
              </Field>
            </div>
          </section>

          <section className="form-section">
            <h3 className="form-section__title">Tags</h3>
            <TagPicker value={data.tags} onChange={(tags) => setData((d) => ({ ...d, tags }))}
                       getColor={getTlcTagStyle}/>
          </section>
        </div>

        <footer className="modal__foot">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--primary">{initial ? "Save changes" : "Add customer"}</button>
        </footer>
      </form>
    </div>
  );
}

export default CustomerForm;
