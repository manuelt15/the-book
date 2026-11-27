import * as React from "react";
import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoticeTone = "success" | "error";

/**
 * Aviso de resultado: dos tonos, uno para lo que sale bien y otro para lo que no.
 * Nunca una alerta del navegador: el mensaje vive en la página, se anuncia con el rol que
 * toca (`status` para el éxito, `alert` para el error) y se puede cerrar.
 */
export function Notice({
  tone,
  children,
  onDismiss,
  className,
}: {
  tone: NoticeTone;
  children: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  const Icon = tone === "success" ? CircleCheckIcon : TriangleAlertIcon;

  return (
    <div
      role={tone === "success" ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2 rounded-lg border px-3 py-2 text-[14px] leading-5",
        tone === "success"
          ? "border-hairline bg-canvas-soft text-ink"
          : "border-[rgba(255,122,23,0.4)] bg-[rgba(255,122,23,0.08)] text-sunset",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p className="m-0 flex-1">{children}</p>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="caption-mono-sm shrink-0 cursor-pointer rounded-full border border-hairline px-2 py-0.5 text-[10px] text-mute transition-colors hover:border-white/40 hover:text-ink"
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
