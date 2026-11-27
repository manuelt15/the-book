import { LoaderCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * El icono que gira mientras una petición está en marcha. Sin palabra «cargando»: el botón
 * mantiene su texto y solo añade el giro. `motion-reduce` lo detiene si el sistema pide
 * menos movimiento.
 */
export function Spinner({ className }: { className?: string }) {
  return (
    <LoaderCircleIcon
      className={cn("size-4 shrink-0 animate-spin motion-reduce:animate-none", className)}
      aria-hidden="true"
      data-spinner="true"
    />
  );
}
