// Lettura dei dati da ESPN: partite, dettaglio partita e classifiche.
import { campionatoValido } from "./campionati";
import { nomeSquadra } from "./nomi";

export function leggiClassifica(e) {
  let t = [],
    n = (e) => {
      Array.isArray(e?.standings?.entries) && t.push(e.standings.entries);
      for (let t of e?.children || []) n(t);
    };
  n(e);
  let r = (t.find((e) => e.length) || [])
    .filter((e) => e.team?.id)
    .map((e, t) => {
      let n = (t) => {
        let n = e.stats?.find((e) => e.name === t);
        return n?.displayValue !== undefined && n.displayValue !== ""
          ? String(n.displayValue)
          : typeof n?.value == "number"
            ? String(n.value)
            : "–";
      };
      return {
        id: String(e.team.id),
        name: nomeSquadra(e.team),
        logo: e.team.logo || e.team.logos?.[0]?.href || "",
        position: n("rank") === "–" ? String(t + 1) : n("rank"),
        points: n("points"),
        played: n("gamesPlayed"),
        won: n("wins"),
        drawn: n("ties"),
        lost: n("losses"),
        goalsFor: n("pointsFor"),
        goalsAgainst: n("pointsAgainst"),
        difference: n("pointDifferential"),
      };
    });
  r.sort((e, t) => Number(e.position) - Number(t.position));
  let i = Number(e.season?.year);
  return {
    season: Number.isInteger(i) && i > 1900 ? i + "/" + String(i + 1).slice(-2) : "in corso",
    rows: r,
  };
}

export async function caricaClassifica(e) {
  try {
    let t = await fetch("https://site.api.espn.com/apis/v2/sports/soccer/" + e + "/standings", {
      cache: "no-store",
      signal: AbortSignal.timeout(15e3),
    });
    if (!t.ok) throw Error("Fonte non disponibile");
    let n = leggiClassifica(await t.json());
    if (!n.rows.length) throw Error("Classifica assente");
    return {
      ...n,
      retrievedAt: new Date().toISOString(),
    };
  } catch {
    let t = await fetch("/api/classifiche?league=" + e, {
        cache: "no-store",
        signal: AbortSignal.timeout(2e4),
      }),
      n = await t.json();
    if (!t.ok) throw Error(n.error || "Classifica non disponibile");
    return n;
  }
}

export async function caricaDatiEspn(e) {
  let parametri = new URLSearchParams(e.split("?")[1]),
    partitaId = parametri.get("event"),
    campionato = parametri.get("league") || "ita.1";
  if (!campionatoValido(campionato)) throw Error("Campionato non valido");
  let daEspn = async () => {
    let e = await fetch(
      "https://site.api.espn.com/apis/site/v2/sports/soccer/" +
        campionato +
        "/" +
        (partitaId ? "summary?event=" + partitaId : "scoreboard?dates=" + parametri.get("date")),
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15e3),
      },
    );
    if (!e.ok) throw Error("Fonte ESPN non disponibile (" + e.status + ")");
    let i = await e.json();
    return partitaId
      ? {
          source: "ESPN",
          league: campionato,
          retrievedAt: new Date().toISOString(),
          header: i.header,
          rosters: i.rosters || [],
          teams: i.boxscore?.teams || [],
          events: i.keyEvents || [],
          commentary: Array.isArray(i.commentary) ? i.commentary : [],
          gameInfo: i.gameInfo,
        }
      : {
          source: "ESPN",
          league: campionato,
          retrievedAt: new Date().toISOString(),
          events: i.events || [],
        };
  };
  try {
    return await daEspn();
  } catch {
    let t = await fetch(e, {
        cache: "no-store",
        signal: AbortSignal.timeout(2e4),
      }),
      n = await t.json();
    if (!t.ok) throw Error(n.error || "Errore di collegamento");
    return n;
  }
}
