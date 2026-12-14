import "./FileDragger.scss";
import { type ChangeEvent, type DragEvent, type KeyboardEvent, useId, useRef, useState } from "react";
import { acceptLabel, extOf, fmtFileSize, isAccepted } from "../../utils/tax.ts";

export interface ExistingFile {
  name: string;
  url: string;
}

export interface FileDraggerProps {
  /** Newly picked file (controlled by the parent) */
  file: File | null;
  onChange: (file: File | null) => void;
  /** A file that is already stored on the server */
  existing?: ExistingFile | null;
  /** Same format as <input accept>, e.g. ".pdf,.png,.jpg" */
  accept?: string;
  maxSizeMB?: number;
  disabled?: boolean;
  /** Accessible name for the drop area */
  label?: string;
  hint?: string;
  /** External error (e.g. server validation). Local validation errors are handled internally. */
  error?: string;
}

function FileDragger ({
                        file,
                        onChange,
                        existing = null,
                        accept,
                        maxSizeMB,
                        disabled = false,
                        label = "Upload a file",
                        hint,
                        error,
                      }: FileDraggerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [over, setOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const shownError = error ?? localError;

  const defaultHint = [
    accept ? `${acceptLabel(accept)}` : "Any file",
    maxSizeMB ? `up to ${maxSizeMB} MB` : "",
  ].filter(Boolean).join(" ");

  const pick = (list: FileList | null) => {
    const picked = list?.[0];
    if (!picked) return;
    if (!isAccepted(picked, accept)) {
      setLocalError(`Unsupported file type. Allowed: ${acceptLabel(accept)}.`);
      return;
    }
    if (maxSizeMB && picked.size > maxSizeMB * 1024 * 1024) {
      setLocalError(`That file is ${fmtFileSize(picked.size)}. The maximum is ${maxSizeMB} MB.`);
      return;
    }
    setLocalError(null);
    onChange(picked);
  };

  const openPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    pick(e.target.files);
    e.target.value = ""; // allow picking the same file again
  };

  const onDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setOver(true);
  };

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    if (!disabled) pick(e.dataTransfer.files);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPicker();
    }
  };

  const fileCard = (name: string, meta: string, link?: string, onRemove?: () => void) => (
    <div className="dragger__file">
      <span className="dragger__ext" aria-hidden="true">{extOf(name) || "file"}</span>
      <div className="dragger__info">
        {link ? (
          <a className="dragger__name" href={link} target="_blank" rel="noreferrer" title={name}>{name} ↗</a>
        ) : (
          <div className="dragger__name" title={name}>{name}</div>
        )}
        <div className="dragger__meta">{meta}</div>
      </div>
      <div className="dragger__actions">
        <button type="button" className="btn btn--small" onClick={openPicker} disabled={disabled}>Replace</button>
        <button type="button" className="icon-btn" aria-label={`Remove ${name}`} disabled={disabled}
                onClick={() => {
                  setLocalError(null);
                  onRemove?.();
                }}>×
        </button>
      </div>
    </div>
  );

  return (
    <div className="dragger-wrap">
      <div
        className={[
          "dragger",
          over ? "is-over" : "",
          shownError ? "is-invalid" : "",
          disabled ? "is-disabled" : "",
        ].filter(Boolean).join(" ")}
        onDragEnter={onDrag}
        onDragOver={onDrag}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          className="dragger__input"
          type="file"
          accept={accept}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          onChange={onInput}
        />

        {file ? (
          fileCard(file.name, `${fmtFileSize(file.size)} · will upload on save`, undefined, () => onChange(null))
        ) : existing ? (
          fileCard(existing.name, "Uploaded", existing.url, () => {})
        ) : (
          <div
            className="dragger__drop"
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label={label}
            aria-describedby={hintId}
            aria-disabled={disabled}
            onClick={openPicker}
            onKeyDown={onKey}
          >
            <span className="dragger__icon" aria-hidden="true">↑</span>
            <span className="dragger__title"><strong>Click to upload</strong> or drag and drop</span>
            <span className="dragger__hint" id={hintId}>{hint ?? defaultHint}</span>
          </div>
        )}
      </div>
      {shownError && <span className="field__error" role="alert">{shownError}</span>}
    </div>
  );
}

export default FileDragger;
