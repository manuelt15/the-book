import { describe, expect, it } from "vitest";
import { potMessage } from "./messages";
import { checkPot } from "@/lib/settlement/pot";

describe("potMessage", () => {
  it("dice cuánto falta, con el importe en el idioma de la pantalla", () => {
    const check = checkPot([{ amountCents: 2000 }], [{ amountCents: 1999 }]);
    expect(potMessage(check, "en")).toBe("The pot does not balance: 0.01 missing.");
    expect(potMessage(check, "es")).toBe("La caja no cuadra: faltan 0,01.");
  });

  it("dice cuánto sobra", () => {
    const check = checkPot([{ amountCents: 1000 }], [{ amountCents: 1150 }]);
    expect(potMessage(check, "en")).toBe("The pot does not balance: 1.50 over.");
    expect(potMessage(check, "es")).toBe("La caja no cuadra: sobran 1,50.");
  });

  it("no hay mensaje cuando la caja cuadra", () => {
    expect(potMessage(checkPot([{ amountCents: 1000 }], [{ amountCents: 1000 }]), "en")).toBeNull();
  });
});
