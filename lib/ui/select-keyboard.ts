/**
 * Teclado del selector propio. La lógica vive aquí, sin React, para poder probarla entera
 * sin navegador: el componente solo la aplica.
 */

export type SelectKeyState = {
  open: boolean;
  /** Opción resaltada dentro de la lista. */
  activeIndex: number;
};

export type SelectKeyAction =
  | { type: "open"; activeIndex: number }
  | { type: "close" }
  | { type: "move"; activeIndex: number }
  | { type: "select"; activeIndex: number }
  | { type: "none" };

/** Un índice siempre dentro de la lista. */
export function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  if (index < 0) return 0;
  if (index > count - 1) return count - 1;
  return index;
}

/**
 * Qué hace una tecla en el selector. La lista da la vuelta: de la última se vuelve a la
 * primera y al revés, como en un desplegable de verdad.
 */
export function selectKeyAction(
  key: string,
  state: SelectKeyState,
  count: number,
): SelectKeyAction {
  if (count <= 0) return { type: "none" };
  const last = count - 1;

  switch (key) {
    case "ArrowDown":
      return state.open
        ? { type: "move", activeIndex: state.activeIndex >= last ? 0 : state.activeIndex + 1 }
        : { type: "open", activeIndex: clampIndex(state.activeIndex, count) };
    case "ArrowUp":
      return state.open
        ? { type: "move", activeIndex: state.activeIndex <= 0 ? last : state.activeIndex - 1 }
        : { type: "open", activeIndex: clampIndex(state.activeIndex, count) };
    case "Home":
      return state.open ? { type: "move", activeIndex: 0 } : { type: "none" };
    case "End":
      return state.open ? { type: "move", activeIndex: last } : { type: "none" };
    case "Enter":
    case " ":
      return state.open
        ? { type: "select", activeIndex: clampIndex(state.activeIndex, count) }
        : { type: "open", activeIndex: clampIndex(state.activeIndex, count) };
    case "Escape":
      return state.open ? { type: "close" } : { type: "none" };
    case "Tab":
      return state.open ? { type: "close" } : { type: "none" };
    default:
      return { type: "none" };
  }
}
