"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "cn";
import { selectKeyAction } from "@/lib/ui/select-keyboard";

export type SelectOption = {
  value: string;
  label: string;
};

/**
 * Selector propio. No hay ningún desplegable nativo en el DOM: un botón con `role="combobox"`
 * y una lista con `role="listbox"` que se abre debajo. El foco se queda en el botón y la
 * opción activa se anuncia con `aria-activedescendant`, que es el patrón de los combobox.
 *
 * El valor viaja en un input oculto para que el formulario siga mandándolo con FormData.
 */
export function Select({
  id,
  name,
  value,
  onChange,
  options,
  placeholder,
  labelId,
  disabled,
  invalid,
  className,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  /** Id de la etiqueta, para nombrar la lista. */
  labelId?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const baseId = React.useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const selected = options.find((option) => option.value === value) ?? null;

  // Al abrir y al cambiar el valor, la opción activa es la elegida.
  React.useEffect(() => {
    const index = options.findIndex((option) => option.value === value);
    setActiveIndex(index >= 0 ? index : 0);
  }, [value, options]);

  // Clic fuera: la lista se cierra.
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    const action = selectKeyAction(
      event.key,
      { open, activeIndex },
      options.length,
    );

    if (action.type === "none") return;

    if (event.key === "Tab") {
      // El tabulador sigue su camino: solo se cierra la lista.
      setOpen(false);
      return;
    }

    event.preventDefault();

    if (action.type === "open") {
      setOpen(true);
      setActiveIndex(action.activeIndex);
      return;
    }
    if (action.type === "close") {
      setOpen(false);
      return;
    }
    if (action.type === "move") {
      setActiveIndex(action.activeIndex);
      return;
    }

    const option = options[action.activeIndex];
    if (option) onChange(option.value);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        aria-invalid={invalid ? true : undefined}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onKeyDown}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas-soft px-3 text-left text-[14px] text-ink transition-colors outline-none hover:border-white/30 focus-visible:border-white/40 disabled:cursor-not-allowed disabled:opacity-40",
          invalid && "border-[rgba(255,122,23,0.6)]",
        )}
      >
        <span className={cn("truncate", !selected && "text-mute")}>
          {selected ? selected.label : (placeholder ?? "")}
        </span>
        <ChevronDownIcon className="size-4 shrink-0 text-mute" aria-hidden="true" />
      </button>

      <input type="hidden" name={name} value={value} />

      {open ? (
        <ul
          role="listbox"
          id={listboxId}
          aria-labelledby={labelId ?? id}
          className="absolute z-30 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-hairline bg-canvas-card p-1"
        >
          {options.length === 0 ? (
            <li className="body-sm px-3 py-2 text-mute">-</li>
          ) : (
            options.map((option, index) => (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={option.value === value}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-2 text-[14px]",
                  index === activeIndex ? "bg-white/[0.06] text-ink" : "text-body",
                )}
              >
                {option.label}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
