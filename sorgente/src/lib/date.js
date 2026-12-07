// Date e orari, sempre in ora italiana (Europe/Rome).

export const FUSO_ORARIO = "Europe/Rome";

export const giornoISO = (e) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: FUSO_ORARIO,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(e);

export const spostaGiorni = (e, t) => {
  let n = new Date(e + "T12:00:00Z");
  return n.setUTCDate(n.getUTCDate() + t), giornoISO(n);
};

export const oggi = () => giornoISO(new Date());

export const inizioSettimana = () => {
  let e = new Date(oggi() + "T12:00:00Z");
  return e.setUTCDate(e.getUTCDate() - ((e.getUTCDay() + 2) % 7)), giornoISO(e);
};

export const formattaData = (e, t) =>
  new Intl.DateTimeFormat("it-IT", {
    timeZone: FUSO_ORARIO,
    ...t,
  }).format(new Date(e));

export const ora = (e) =>
  formattaData(e, {
    hour: "2-digit",
    minute: "2-digit",
  });

export function testoInizioPartita(e) {
  return (
    "La partita inizia " +
    (giornoISO(new Date(e)) === oggi()
      ? "oggi alle " + ora(e)
      : formattaData(e, {
          weekday: "long",
          day: "numeric",
          month: "long",
        }) +
        " alle " +
        ora(e)) +
    "."
  );
}
