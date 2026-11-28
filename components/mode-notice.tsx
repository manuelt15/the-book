import { Card } from "@/components/ui/card";
import type { Dict } from "@/lib/i18n/dictionary";

/**
 * Aviso de la demo: una franja fina bajo la cabecera. Tiene que verse sin estorbar y no dejar
 * dudas de que los datos no son de nadie ni se guardan.
 */
export function DemoBanner({ t }: { t: Dict }) {
  return (
    <div className="border-b border-hairline bg-canvas-soft">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-8 py-2">
        <span className="rounded-full border border-[var(--border-button)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[1.2px] text-mute">
          {t.demo.badge}
        </span>
        <p className="caption-mono-sm">{t.demo.line}</p>
      </div>
    </div>
  );
}

/**
 * Un despliegue de producción sin las variables de Supabase. Se dice en pantalla y no se simula
 * nada: sin base de datos no hay libro, y una demo ahí pasaría por el producto.
 */
export function ConfigProblem({ t }: { t: Dict }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-8 py-16">
      <div className="w-full max-w-[560px]">
        <p className="caption-mono">{t.config.eyebrow}</p>
        <h1 className="display-sm mt-3 mb-6">{t.config.title}</h1>
        <Card className="p-6">
          <p className="body-sm text-body">{t.config.line}</p>
          <p className="caption-mono-sm mt-4 text-mute">
            NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_ANON_KEY
          </p>
        </Card>
      </div>
    </main>
  );
}
