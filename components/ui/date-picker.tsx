"use client";

import * as React from "react";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "cn";
import {
  calendarKeyAction,
  formatIsoForDisplay,
  monthGrid,
  parseIso,
  shiftMonth,
  todayIso,
  type YearMonth,
} from "@/lib/ui/calendar";
import type { Locale } from "@/lib/i18n/dictionary";

export type CalendarLabels = {
  months: string[];
  weekdays: string[];
  prevMonth: string;
  nextMonth: string;
  choose: string;
  chosen: string;
};

/**
 * Calendario propio. No hay selector de fecha del navegador ni calendario del sistema: un
 * botón que abre una rejilla de días. El foco va a los días con las flechas y la fecha sigue
 * siendo `YYYY-MM-DD`, que es lo que espera la API.
 */
export function DatePicker({
  id,
  name,
  value,
  onChange,
  locale,
  labels,
  required,
  className,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  locale: Locale;
  labels: CalendarLabels;
  required?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [focusedIso, setFocusedIso] = React.useState(value || todayIso());
  const rootRef = React.useRef<HTMLDivElement>(null);
  const dayRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const baseId = React.useId();
  const dialogId = `${baseId}-calendar`;

  const selected = parseIso(value);
  const focused = parseIso(focusedIso) ?? parseIso(todayIso());
  const view: YearMonth = { year: focused!.year, month: focused!.month };

  // Al cambiar el valor desde fuera, el foco del calendario le sigue.
  React.useEffect(() => {
    if (value) setFocusedIso(value);
  }, [value]);

  // Clic fuera: el calendario se cierra.
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Al abrirse, el foco va al día marcado.
  React.useEffect(() => {
    if (!open) return;
    const button = dayRefs.current.get(focusedIso);
    button?.focus();
  }, [open, focusedIso]);

  function moveFocus(nextIso: string) {
    setFocusedIso(nextIso);
    // El foco real lo mueve el efecto, cuando el día ya está en el DOM.
    requestAnimationFrame(() => dayRefs.current.get(nextIso)?.focus());
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onChange(focusedIso);
      setOpen(false);
      return;
    }
    const nextIso = calendarKeyAction(event.key, focusedIso);
    if (!nextIso) return;
    event.preventDefault();
    moveFocus(nextIso);
  }

  function changeMonth(delta: number) {
    moveFocus(shiftMonth(focusedIso, delta));
  }

  const weeks = monthGrid(view);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-required={required ? true : undefined}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas-soft px-3 text-left text-[14px] text-ink transition-colors outline-none hover:border-white/30 focus-visible:border-white/40",
          !selected && "text-mute",
        )}
      >
        <span className="truncate">
          {selected ? formatIsoForDisplay(value, locale) : labels.choose}
        </span>
        <CalendarIcon className="size-4 shrink-0 text-mute" aria-hidden="true" />
      </button>

      <input type="hidden" name={name} value={value} />

      {open ? (
        <div
          id={dialogId}
          role="dialog"
          aria-label={labels.choose}
          onKeyDown={onKeyDown}
          className="absolute z-30 mt-1 w-[19rem] rounded-lg border border-hairline bg-canvas-card p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={labels.prevMonth}
              onClick={() => changeMonth(-1)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-hairline text-mute transition-colors hover:border-white/40 hover:text-ink"
            >
              <ChevronLeftIcon className="size-4" aria-hidden="true" />
            </button>
            <p className="caption-mono-sm text-ink">
              {labels.months[view.month - 1]} {view.year}
            </p>
            <button
              type="button"
              aria-label={labels.nextMonth}
              onClick={() => changeMonth(1)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-full border border-hairline text-mute transition-colors hover:border-white/40 hover:text-ink"
            >
              <ChevronRightIcon className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1" role="row">
            {labels.weekdays.map((weekday) => (
              <span key={weekday} className="caption-mono-sm text-center text-[10px] text-mute">
                {weekday}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {weeks.flat().map((iso, index) => {
              if (!iso) return <span key={`empty-${index}`} aria-hidden="true" />;
              const day = parseIso(iso)!.day;
              const isSelected = iso === value;
              const isFocused = iso === focusedIso;
              const isToday = iso === todayIso();
              return (
                <button
                  key={iso}
                  type="button"
                  ref={(element) => {
                    if (element) dayRefs.current.set(iso, element);
                    else dayRefs.current.delete(iso);
                  }}
                  tabIndex={isFocused ? 0 : -1}
                  aria-label={formatIsoForDisplay(iso, locale)}
                  aria-pressed={isSelected}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={cn(
                    "num flex h-8 cursor-pointer items-center justify-center rounded-md text-[13px] transition-colors",
                    isSelected
                      ? "bg-ink text-canvas"
                      : isFocused
                        ? "border border-white/40 text-ink"
                        : "text-body hover:bg-white/[0.06]",
                    isToday && !isSelected && "text-sunset",
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            {labels.chosen}
          </p>
        </div>
      ) : null}
    </div>
  );
}
