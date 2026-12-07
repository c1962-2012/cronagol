// Elenco dei campionati e delle coppe seguiti dall'app.

export const CAMPIONATI = [
  {
    id: "ita.1",
    name: "Serie A",
    country: "Italia",
    cup: false,
  },
  {
    id: "eng.1",
    name: "Premier League",
    country: "Inghilterra",
    cup: false,
  },
  {
    id: "esp.1",
    name: "Liga",
    country: "Spagna",
    cup: false,
  },
  {
    id: "ger.1",
    name: "Bundesliga",
    country: "Germania",
    cup: false,
  },
  {
    id: "fra.1",
    name: "Ligue 1",
    country: "Francia",
    cup: false,
  },
  {
    id: "uefa.champions",
    name: "Champions League",
    country: "Europa",
    cup: true,
  },
  {
    id: "uefa.europa",
    name: "Europa League",
    country: "Europa",
    cup: true,
  },
  {
    id: "uefa.europa.conf",
    name: "Conference League",
    country: "Europa",
    cup: true,
  },
];

export const campionatoValido = (e) => CAMPIONATI.some((t) => t.id === e);

export const nomeCampionato = (e) => CAMPIONATI.find((t) => t.id === e)?.name || "Campionato";

export function unisciPartite(e, t, n) {
  let r = (e) => e.__league + "|" + (e.__feedDay || e.date.slice(0, 10)),
    i = new Set(t.map((e) => e.league + "|" + e.day)),
    a = new Map(e.map((e) => [e.id, e])),
    o = new Map(e.filter((e) => !i.has(r(e)) || Number(e.__requestedAt || 0) > n).map((e) => [e.id, e]));
  for (let e of t)
    for (let t of e.events) {
      let r = {
          ...t,
          __league: e.league,
          __feedDay: e.day,
          __requestedAt: n,
        },
        i = a.get(t.id);
      o.set(t.id, i && Number(i.__requestedAt || 0) > n ? i : r);
    }
  return [...o.values()].sort((e, t) => e.date.localeCompare(t.date) || e.id.localeCompare(t.id));
}

export const CAMPIONATI_NAZIONALI = CAMPIONATI.filter((e) => !e.cup);
