/**
 * Avisos de un formulario: uno de error y uno de éxito, con la misma regla para los dos.
 * El reducer va aparte del componente para poder probarlo sin navegador.
 */

export type NoticeTone = "success" | "error";

export type FormNotice = {
  tone: NoticeTone;
  text: string;
};

export type FormNoticeAction =
  | { type: "error"; text: string }
  | { type: "success"; text: string }
  /** El usuario toca un campo: el aviso viejo se va. */
  | { type: "edit" }
  | { type: "reset" };

export function noticeReducer(
  state: FormNotice | null,
  action: FormNoticeAction,
): FormNotice | null {
  switch (action.type) {
    case "error":
      return { tone: "error", text: action.text };
    case "success":
      return { tone: "success", text: action.text };
    case "edit":
    case "reset":
      return null;
    default:
      return state;
  }
}
