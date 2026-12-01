import { readFileSync, writeFileSync, existsSync } from "node:fs";

const FIL = "sokere.json";

// Ved oppstart: les søkerne fra fila hvis den finnes, ellers start med en tom liste
export const sokere = existsSync(FIL) ? JSON.parse(readFileSync(FIL, "utf-8")) : [];

// Skriver hele lista til fila. Kalles etter hver endring.
export function lagre() {
  writeFileSync(FIL, JSON.stringify(sokere, null, 2));
}
