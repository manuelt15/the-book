import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Notice } from "@/components/ui/notice";
import { Select } from "@/components/ui/select";
import { dictionaries } from "@/lib/i18n/dictionary";

/**
 * Lo que se puede comprobar sin navegador: el HTML que sale del servidor. Ni un desplegable
 * ni un selector de fecha nativos, el aviso con su rol, y el botón con el icono de progreso.
 */

const PLAYERS = [
  { value: "ana", label: "Ana" },
  { value: "beto", label: "Beto" },
];

describe("Select", () => {
  it("no renderiza ningún desplegable nativo", () => {
    const html = renderToStaticMarkup(
      createElement(Select, {
        id: "rebuy-player",
        name: "playerId",
        value: "ana",
        onChange: () => {},
        options: PLAYERS,
      }),
    );

    expect(html).not.toMatch(/<[s]elect/);
    expect(html).not.toMatch(/<[o]ption/);
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-haspopup="listbox"');
  });

  it("lleva el valor al formulario en un input oculto", () => {
    const html = renderToStaticMarkup(
      createElement(Select, {
        id: "rebuy-player",
        name: "playerId",
        value: "beto",
        onChange: () => {},
        options: PLAYERS,
      }),
    );

    expect(html).toContain('name="playerId"');
    expect(html).toContain('value="beto"');
    expect(html).toContain("Beto");
  });
});

describe("DatePicker", () => {
  it("no renderiza el selector de fecha nativo y guarda la fecha en YYYY-MM-DD", () => {
    const html = renderToStaticMarkup(
      createElement(DatePicker, {
        id: "playedOn",
        name: "playedOn",
        value: "2026-11-21",
        onChange: () => {},
        locale: "es",
        labels: dictionaries.es.calendar,
      }),
    );

    expect(html).not.toMatch(/type="da[t]e"/);
    expect(html).not.toMatch(/<[i]nput[^>]*type="da[t]e"/);
    expect(html).toContain('name="playedOn"');
    expect(html).toContain('value="2026-11-21"');
    expect(html).toContain("21 de noviembre de 2026");
  });
});

describe("Notice", () => {
  it("el error se anuncia como alerta y el éxito como estado", () => {
    const error = renderToStaticMarkup(
      createElement(Notice, { tone: "error", children: "El importe no es válido." }),
    );
    const success = renderToStaticMarkup(
      createElement(Notice, {
        tone: "success",
        children: "La recompra ya está en el libro.",
      }),
    );

    expect(error).toContain('role="alert"');
    expect(error).toContain("text-sunset");
    expect(success).toContain('role="status"');
    expect(success).toContain("La recompra ya está en el libro.");
  });
});

describe("Button", () => {
  it("mientras espera, gira un icono y el texto se queda", () => {
    const html = renderToStaticMarkup(
      createElement(Button, { pending: true }, "Añadir recompra"),
    );

    expect(html).toContain('data-spinner="true"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("disabled");
    expect(html).toContain("Añadir recompra");
  });

  it("sin espera, no hay icono ni atributo de progreso", () => {
    const html = renderToStaticMarkup(createElement(Button, {}, "Añadir recompra"));

    expect(html).not.toContain('data-spinner="true"');
    expect(html).not.toContain("aria-busy");
  });
});
