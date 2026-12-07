// Stato delle partite (in corso, da giocare, terminate) e funzioni di supporto.
import { ora } from "./date";

export const FILTRI_STATO = [
  ["all", "Tutte"],
  ["live", "In corso"],
  ["next", "Da giocare"],
  ["end", "Terminate"],
];

export function statoPartita(e) {
  let t = e?.competitions?.[0]?.status || e?.status;
  return t?.type?.completed ? "post" : t?.type?.state;
}

export function passaFiltro(e, t) {
  let n = statoPartita(e);
  return (
    t === "all" ||
    (t === "live" ? n === "in" : t === "next" ? n === "pre" : t === "end" ? n === "post" : false)
  );
}

export function messaggioNessunaPartita(e) {
  return e === "live"
    ? "Nessuna partita in corso"
    : e === "next"
      ? "Nessuna partita da giocare"
      : e === "end"
        ? "Nessuna partita terminata"
        : "Nessuna partita in questa selezione";
}

export function giocaSquadra(e, t) {
  return t ? (e?.competitions?.[0]?.competitors || []).some((e) => String(e.team?.id) === String(t)) : false;
}

export function partitaDaSeguire(e, t = Date.now()) {
  let n = e?.competitions?.[0];
  if (!n) return false;
  let r = n.status?.type || {},
    i = new Date(e.date).getTime();
  return r.state === "in"
    ? true
    : /POSTPONED|CANCEL/.test(r.name || "")
      ? false
      : r.state === "pre"
        ? i - t < 15 * 6e4 && t - i < 3 * 36e5
        : r.state === "post"
          ? t - i < 150 * 6e4
          : false;
}

export const competizione = (e) => e?.competitions?.[0];

export const casaTrasferta = (e) => {
  let t = competizione(e);
  return ["home", "away"].map((e) => t?.competitors?.find((t) => t.homeAway === e));
};

export const valorePunteggio = (e) => (typeof e == "object" ? (e?.displayValue ?? e?.value) : e);

export function classeStato(e) {
  let t = competizione(e)?.status?.type?.name || "";
  if (/POSTPONED|CANCEL|SUSPEND|DELAY|ABANDON/.test(t)) return "st-off";
  let n = statoPartita(e);
  return n === "in" ? "st-live" : n === "post" ? "st-end" : "st-next";
}

export function testoStato(e) {
  let t = competizione(e)?.status,
    n = t?.type?.name || "";
  return /POSTPONED/.test(n)
    ? "Rinviata"
    : /CANCEL/.test(n)
      ? "Annullata"
      : /SUSPEND|DELAY/.test(n)
        ? "Sospesa / ritardata"
        : t?.type?.completed
          ? "Terminata"
          : n === "STATUS_HALFTIME"
            ? "Intervallo"
            : t?.type?.state === "in"
              ? t.displayClock || "In corso"
              : Date.now() - new Date(e.date).getTime() > 15 * 6e4
                ? "In attesa di aggiornamento"
                : ora(e.date);
}
