import { describe, expect, it } from "vitest";
import { clampIndex, selectKeyAction } from "./select-keyboard";

describe("selectKeyAction", () => {
  it("abre la lista con las flechas sin mover la opción activa", () => {
    expect(selectKeyAction("ArrowDown", { open: false, activeIndex: 1 }, 3)).toEqual({
      type: "open",
      activeIndex: 1,
    });
    expect(selectKeyAction("ArrowUp", { open: false, activeIndex: 1 }, 3)).toEqual({
      type: "open",
      activeIndex: 1,
    });
  });

  it("mueve la opción activa con las flechas y da la vuelta en los extremos", () => {
    expect(selectKeyAction("ArrowDown", { open: true, activeIndex: 0 }, 3)).toEqual({
      type: "move",
      activeIndex: 1,
    });
    expect(selectKeyAction("ArrowUp", { open: true, activeIndex: 2 }, 3)).toEqual({
      type: "move",
      activeIndex: 1,
    });
    expect(selectKeyAction("ArrowDown", { open: true, activeIndex: 2 }, 3)).toEqual({
      type: "move",
      activeIndex: 0,
    });
    expect(selectKeyAction("ArrowUp", { open: true, activeIndex: 0 }, 3)).toEqual({
      type: "move",
      activeIndex: 2,
    });
  });

  it("va al primer y al último elemento con Inicio y Fin", () => {
    expect(selectKeyAction("Home", { open: true, activeIndex: 2 }, 3)).toEqual({
      type: "move",
      activeIndex: 0,
    });
    expect(selectKeyAction("End", { open: true, activeIndex: 0 }, 3)).toEqual({
      type: "move",
      activeIndex: 2,
    });
  });

  it("elige la opción activa con Enter y con espacio", () => {
    expect(selectKeyAction("Enter", { open: true, activeIndex: 2 }, 3)).toEqual({
      type: "select",
      activeIndex: 2,
    });
    expect(selectKeyAction(" ", { open: true, activeIndex: 1 }, 3)).toEqual({
      type: "select",
      activeIndex: 1,
    });
  });

  it("cierra con Escape y con Tab, y no hace nada si ya estaba cerrada", () => {
    expect(selectKeyAction("Escape", { open: true, activeIndex: 0 }, 3)).toEqual({ type: "close" });
    expect(selectKeyAction("Tab", { open: true, activeIndex: 0 }, 3)).toEqual({ type: "close" });
    expect(selectKeyAction("Escape", { open: false, activeIndex: 0 }, 3)).toEqual({ type: "none" });
  });

  it("ignora las teclas que no son del selector", () => {
    expect(selectKeyAction("a", { open: true, activeIndex: 0 }, 3)).toEqual({ type: "none" });
    expect(selectKeyAction("Enter", { open: true, activeIndex: 0 }, 0)).toEqual({ type: "none" });
  });
});

describe("clampIndex", () => {
  it("nunca se sale de la lista", () => {
    expect(clampIndex(-3, 3)).toBe(0);
    expect(clampIndex(9, 3)).toBe(2);
    expect(clampIndex(1, 3)).toBe(1);
    expect(clampIndex(1, 0)).toBe(0);
  });
});
