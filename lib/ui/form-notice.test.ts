import { describe, expect, it } from "vitest";
import { noticeReducer } from "./form-notice";

describe("noticeReducer", () => {
  it("guarda el error que devuelve la API", () => {
    expect(noticeReducer(null, { type: "error", text: "The rebuy is not valid." })).toEqual({
      tone: "error",
      text: "The rebuy is not valid.",
    });
  });

  it("guarda el aviso de éxito", () => {
    expect(noticeReducer(null, { type: "success", text: "The rebuy is in the book." })).toEqual({
      tone: "success",
      text: "The rebuy is in the book.",
    });
  });

  it("limpia el mensaje en cuanto el usuario toca el campo", () => {
    const withError = noticeReducer(null, { type: "error", text: "The rebuy is not valid." });
    expect(noticeReducer(withError, { type: "edit" })).toBeNull();
  });

  it("vuelve a estar vacío al enviar otra vez", () => {
    const withError = noticeReducer(null, { type: "error", text: "The rebuy is not valid." });
    expect(noticeReducer(withError, { type: "reset" })).toBeNull();
  });

  it("un error nuevo pisa al anterior", () => {
    const first = noticeReducer(null, { type: "error", text: "First" });
    expect(noticeReducer(first, { type: "error", text: "Second" })).toEqual({
      tone: "error",
      text: "Second",
    });
  });
});
