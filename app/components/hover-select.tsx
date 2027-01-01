"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";

type Option = { value: string; label: string };
type OptionGroup = { label: string; options: Option[] };
type Props = { id?: string; value: string; onChange: (value: string) => void; options?: Option[]; groups?: OptionGroup[]; placeholder?: string; disabled?: boolean; required?: boolean };

export default function HoverSelect({ id, value, onChange, options = [], groups = [], placeholder = "انتخاب کنید", disabled = false }: Props) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState("");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const flatOptions = groups.length ? groups.flatMap((group) => group.options) : options;
  const selected = flatOptions.find((option) => option.value === value);
  const cancelClose = () => { if (closeTimer.current) clearTimeout(closeTimer.current); closeTimer.current = null; };
  const scheduleClose = (event?: ReactPointerEvent<HTMLDivElement>) => {
    if (event && event.pointerType !== "mouse") return;
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 900);
  };
  const choose = (option: Option) => { onChange(option.value); setHighlighted(option.value); setOpen(false); cancelClose(); };

  useEffect(() => () => cancelClose(), []);
  useEffect(() => {
    if (!open) return;
    const onOutside = (event: globalThis.PointerEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false); };
    const onEscape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => { document.removeEventListener("pointerdown", onOutside); document.removeEventListener("keydown", onEscape); };
  }, [open]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled || flatOptions.length === 0) return;
    const currentIndex = flatOptions.findIndex((option) => option.value === (highlighted || value));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); setOpen(true);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + direction + flatOptions.length) % flatOptions.length;
      if (flatOptions[nextIndex]) setHighlighted(flatOptions[nextIndex].value);
    } else if (event.key === "Enter" || event.key === " ") {
      if (open && highlighted) { event.preventDefault(); const option = flatOptions.find((item) => item.value === highlighted); if (option) choose(option); }
      else { event.preventDefault(); setOpen(true); }
    }
  };

  const renderOption = (option: Option) => <button key={option.value} type="button" role="option" aria-selected={value === option.value}
    className={`hover-select-option${highlighted === option.value ? " is-highlighted" : ""}${value === option.value ? " is-selected" : ""}`}
    onPointerEnter={() => { cancelClose(); setHighlighted(option.value); }} onFocus={() => setHighlighted(option.value)} onClick={() => choose(option)}>{option.label}</button>;

  return <div ref={rootRef} className={`hover-select${open ? " is-open" : ""}`}
    onPointerEnter={(event) => { if (event.pointerType === "mouse") { cancelClose(); setOpen(true); } }} onPointerLeave={scheduleClose}>
    <button id={id} type="button" className="hover-select-trigger" aria-haspopup="listbox" aria-expanded={open} disabled={disabled}
      onClick={() => { cancelClose(); setOpen((current) => !current); }} onKeyDown={onKeyDown}>
      <span>{selected?.label || placeholder}</span><span className="hover-select-chevron" aria-hidden="true">⌄</span>
    </button>
    {open && !disabled && <div className="hover-select-menu" role="listbox" aria-labelledby={id} onPointerEnter={cancelClose}>
      {groups.length ? groups.map((group) => <div className="hover-select-group" key={group.label}><div className="hover-select-group-label">{group.label}</div>{group.options.map(renderOption)}</div>) : options.map(renderOption)}
      {flatOptions.length === 0 && <div className="hover-select-empty">گزینه‌ای وجود ندارد.</div>}
    </div>}
  </div>;
}
