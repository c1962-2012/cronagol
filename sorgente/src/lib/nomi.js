// Nomi delle squadre: confronto tra nomi scritti in modi diversi e nomi in italiano.

export const PAROLE_IGNORATE = new Set([
  "fc",
  "ac",
  "as",
  "ss",
  "ssc",
  "us",
  "cf",
  "sc",
  "afc",
  "cd",
  "ud",
  "rc",
  "rcd",
  "sd",
  "ca",
  "club",
  "calcio",
  "de",
  "the",
  "1",
  "1.",
  "fk",
  "sk",
]);

export function paroleNome(e) {
  return String(e || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/internazionale/g, "inter")
    .replace(/munchen/g, "munich")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((e) => e.length > 1 && !PAROLE_IGNORATE.has(e));
}

export function stessaSquadra(e, t) {
  let n = paroleNome(e),
    r = paroleNome(t);
  if (!n.length || !r.length) return false;
  let [i, a] = n.length <= r.length ? [n, r] : [r, n],
    o = (e, t) => e === t || (e.length >= 4 && t.length >= 4 && (e.startsWith(t) || t.startsWith(e)));
  return i.every((e) => a.some((t) => o(e, t)));
}

export function nomeItaliano(e) {
  return String(e || "")
    .replace(/\b(?:FC\s+)?Internazionale(?:\s+Milano)?\b/gi, "Inter")
    .replace(/\bInter Milan\b/gi, "Inter")
    .replace(/\bAC Milan\b/g, "Milan");
}

export function nomeSquadra(e) {
  return nomeItaliano(e?.shortDisplayName || e?.displayName || e?.name || "Squadra");
}
