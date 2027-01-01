"use client";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

type Option = { value: string; label: string };
type OptionGroup = { label: string; options: Option[] };
type Props = {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options?: Option[];
  groups?: OptionGroup[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
};

export default function HoverSelect({
  id, ariaLabel, value, onChange, options = [], groups = [],
  placeholder = "انتخاب کنید", disabled = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const flatOptions = groups.length ? groups.flatMap((group) => group.options) : options;
  const selected = flatOptions.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  const choose = (option: Option) => {
    onChange(option.value);
    setHighlighted(option.value);
    setOpen(false);
  };
  const toggle = () => {
    if (disabled) return;
    setHighlighted(value || flatOptions[0]?.value || "");
    setOpen((current) => !current);
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled || flatOptions.length === 0) return;
    const currentIndex = flatOptions.findIndex((option) => option.value === (highlighted || value));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + direction + flatOptions.length) % flatOptions.length;
      setHighlighted(flatOptions[nextIndex]?.value || "");
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open && highlighted) {
        const option = flatOptions.find((item) => item.value === highlighted);
        if (option) choose(option);
      } else toggle();
    }
  };
  const renderOption = (option: Option) => (
    <button
      key={option.value}
      type="button"
      role="option"
      aria-selected={value === option.value}
      className={"hover-select-option" + (highlighted === option.value ? " is-highlighted" : "") + (value === option.value ? " is-selected" : "")}
      onClick={() => choose(option)}
    >{option.label}</button>
  );

  return (
    <div ref={rootRef} className={"hover-select" + (open ? " is-open" : "")}>
      <button
        id={id} type="button" className="hover-select-trigger"
        aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open}
        disabled={disabled} onClick={toggle} onKeyDown={onKeyDown}
      >
        <span>{selected?.label || placeholder}</span>
        <span className="hover-select-chevron" aria-hidden="true">{open ? "⌃" : "⌄"}</span>
      </button>
      {open && !disabled && (
        <div className="hover-select-menu" role="listbox" aria-label={ariaLabel || placeholder}>
          {groups.length
            ? groups.map((group) => (
                <div className="hover-select-group" key={group.label}>
                  <div className="hover-select-group-label">{group.label}</div>
                  {group.options.map(renderOption)}
                </div>
              ))
            : options.map(renderOption)}
          {flatOptions.length === 0 && <div className="hover-select-empty">گزینه‌ای وجود ندارد.</div>}
        </div>
      )}
    </div>
  );
}
