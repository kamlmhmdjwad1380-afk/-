"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

type Option = { value: string; label: string };
type Group = { label: string; options: Option[] };
type Props = {
  value: string;
  onChange: (value: string) => void;
  options?: Option[];
  groups?: Group[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  ariaLabel?: string;
};

export default function HoverSelect({ value, onChange, options = [], groups = [], placeholder = "انتخاب کنید", disabled = false, required = false, id, ariaLabel }: Props) {
  const generatedId = useId();
  const listId = id || generatedId;
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(value);
  const allOptions = groups.length ? groups.flatMap(group => group.options) : options;
  const selected = allOptions.find(option => option.value === value);

  useEffect(() => { setHighlighted(value); }, [value]);
  useEffect(() => {
    function close(event: MouseEvent) { if (!root.current?.contains(event.target as Node)) setOpen(false); }
    function escape(event: globalThis.KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", escape); };
  }, []);

  function moveHighlight(direction: number) {
    const current = Math.max(0, allOptions.findIndex(option => option.value === highlighted));
    const next = Math.min(allOptions.length - 1, Math.max(0, current + direction));
    if (allOptions[next]) setHighlighted(allOptions[next].value);
  }
  function handleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true); else moveHighlight(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!open) setOpen(true);
      else { const option = allOptions.find(item => item.value === highlighted); if (option) onChange(option.value); setOpen(false); }
    }
  }
  function choose(option: Option) { onChange(option.value); setHighlighted(option.value); setOpen(false); }
  function renderOption(option: Option) {
    return <button type="button" role="option" aria-selected={value === option.value} key={option.value}
      className={`hover-select-option${highlighted === option.value ? " is-highlighted" : ""}${value === option.value ? " is-selected" : ""}`}
      onMouseEnter={() => setHighlighted(option.value)} onMouseMove={() => setHighlighted(option.value)} onFocus={() => setHighlighted(option.value)} onClick={() => choose(option)}>{option.label}</button>;
  }

  return <div ref={root} className={`hover-select${open ? " is-open" : ""}`} onMouseEnter={() => !disabled && setOpen(true)} onMouseLeave={() => setOpen(false)}>
    <button id={listId} type="button" className="hover-select-trigger" role="combobox" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${listId}-list`} aria-required={required} disabled={disabled} onClick={() => setOpen(current => !current)} onKeyDown={handleKeyDown}>
      <span>{selected?.label || placeholder}</span><span className="hover-select-chevron" aria-hidden="true">⌄</span>
    </button>
    {open && !disabled && <div id={`${listId}-list`} className="hover-select-menu" role="listbox">
      {groups.length ? groups.map(group => <div className="hover-select-group" key={group.label}><div className="hover-select-group-label">{group.label}</div>{group.options.map(renderOption)}</div>) : options.map(renderOption)}
      {allOptions.length === 0 && <div className="hover-select-empty">گزینه‌ای موجود نیست</div>}
    </div>}
    {required && <input aria-hidden="true" tabIndex={-1} className="hover-select-validation" value={value} readOnly required />}
  </div>;
}
