// Avvisi: gol, formazioni, inizio, intervallo, fine ed espulsioni; preferenze salvate.
import { risorsa } from "../config";
import { nomeCampionato } from "./campionati";
import { nomeSquadra } from "./nomi";

export const numeroGol = (e) => Number(typeof e == "object" ? (e?.value ?? e?.displayValue) : e) || 0;

export function chiaveEvento(e) {
  return String(
    e.id ||
      [
        e.team?.id,
        e.clock?.displayValue,
        e.athletesInvolved?.[0]?.id || e.participants?.[0]?.athlete?.id,
      ].join("|"),
  );
}

export function nuoviGol(e, t) {
  let gol = [];
  for (let r of e) {
    let e = r.competitions?.[0];
    if (!e) continue;
    let i = e.competitors?.find((e) => e.homeAway === "home"),
      a = e.competitors?.find((e) => e.homeAway === "away");
    if (!i || !a) continue;
    let o = numeroGol(i.score),
      s = numeroGol(a.score),
      c = e.status?.type?.state || "pre",
      l = (e.details || []).filter((e) => e.scoringPlay === true && !e.shootout),
      u = t.get(r.id),
      d = u?.seenGoals || new Set(),
      f = u?.notified || new Set();
    if (u && (c === "in" || (u.state === "in" && c === "post")) && (u.state === "in" || u.state === "pre"))
      for (let [t, c, p, m] of [
        ["home", i, o, u.home],
        ["away", a, s, u.away],
      ]) {
        if (p <= m) continue;
        let u = p - m,
          h = l.filter((e) => !d.has(chiaveEvento(e)) && String(e.team?.id) === String(c.team?.id)).slice(-u),
          g = u - h.length;
        for (let u = m + 1; u <= p; u++) {
          let d = h[u - m - 1 - g],
            p = d ? "event:" + chiaveEvento(d) : "score:" + t + ":" + u;
          if (f.has(p) || (!d && l.filter((e) => String(e.team?.id) === String(c.team?.id)).length >= u))
            continue;
          f.add(p);
          let _ = d?.athletesInvolved?.[0]?.displayName || d?.participants?.[0]?.athlete?.displayName;
          gol.push({
            id: r.id + ":" + p,
            fixtureId: r.id,
            league: nomeCampionato(r.__league),
            team: nomeSquadra(c.team),
            match: nomeSquadra(i.team) + " – " + nomeSquadra(a.team),
            score: o + " – " + s,
            scorer: _
              ? _ + (d.ownGoal ? " (autogol)" : d.penaltyKick ? " (rigore)" : "")
              : "Marcatore in aggiornamento",
            minute: d?.clock?.displayValue || e.status?.displayClock || "In diretta",
          });
        }
      }
    l.forEach((e) => d.add(chiaveEvento(e))),
      t.set(r.id, {
        home: o,
        away: s,
        state: c,
        seenGoals: d,
        notified: f,
      });
  }
  return gol;
}

export const CHIAVE_SQUADRA = "calcioLive.squadra";

export const CHIAVE_SOLO_MIA = "calcioLive.soloMia";

export function leggiSquadraPreferita() {
  try {
    let e = JSON.parse(localStorage.getItem(CHIAVE_SQUADRA) || "null");
    return e && e.id ? e : null;
  } catch {
    return null;
  }
}

export function salvaSquadraPreferita(e) {
  try {
    e ? localStorage.setItem(CHIAVE_SQUADRA, JSON.stringify(e)) : localStorage.removeItem(CHIAVE_SQUADRA);
  } catch {}
}

export function leggiSoloMia() {
  try {
    return localStorage.getItem(CHIAVE_SOLO_MIA) === "1";
  } catch {
    return false;
  }
}

export function salvaSoloMia(e) {
  try {
    localStorage.setItem(CHIAVE_SOLO_MIA, e ? "1" : "0");
  } catch {}
}

export const TIPI_AVVISO = [
  ["lineups", "Formazioni"],
  ["kickoff", "Inizio"],
  ["halftime", "Intervallo"],
  ["final", "Finale"],
  ["red", "Espulsioni"],
];

export const CHIAVE_AVVISI = "calcioLive.avvisiSquadra";

export const AVVISI_PREDEFINITI = {
  lineups: true,
  kickoff: true,
  halftime: true,
  final: true,
  red: true,
};

export function leggiAvvisi() {
  try {
    return {
      ...AVVISI_PREDEFINITI,
      ...JSON.parse(localStorage.getItem(CHIAVE_AVVISI) || "{}"),
    };
  } catch {
    return {
      ...AVVISI_PREDEFINITI,
    };
  }
}

export function salvaAvvisi(e) {
  try {
    localStorage.setItem(CHIAVE_AVVISI, JSON.stringify(e));
  } catch {}
}

export const numeroPunteggio = (e) => Number(typeof e == "object" ? (e?.value ?? e?.displayValue) : e) || 0;

export const chiaveCartellino = (e) =>
  String(e.id || [e.team?.id, e.clock?.displayValue, e.athletesInvolved?.[0]?.id].join("|"));

export function infoPartita(e) {
  let t = e.competitions[0],
    n = t.competitors.find((e) => e.homeAway === "home"),
    r = t.competitors.find((e) => e.homeAway === "away");
  return {
    c: t,
    home: n,
    away: r,
    match: nomeSquadra(n?.team) + " – " + nomeSquadra(r?.team),
    score: numeroPunteggio(n?.score) + " – " + numeroPunteggio(r?.score),
  };
}

export function avvisiSquadra(e, t, n, r) {
  let avvisi = [];
  if (!t) return avvisi;
  for (let a of e) {
    let e = a.competitions?.[0];
    if (!e || !e.competitors?.some((e) => String(e.team?.id) === String(t))) continue;
    let { home: o, away: s, match: c, score: l } = infoPartita(a),
      u = e.status?.type || {},
      d = u.state || "pre",
      f = u.name === "STATUS_HALFTIME",
      p = (e.details || []).filter((e) => e.redCard === true),
      m = new Set(p.map(chiaveCartellino)),
      h = n.get(a.id),
      g = {
        fixtureId: a.id,
        match: c,
        score: l,
        league: nomeCampionato(a.__league),
      };
    if (
      h &&
      (r.kickoff &&
        h.state === "pre" &&
        d === "in" &&
        avvisi.push({
          ...g,
          id: a.id + ":kickoff",
          label: "INIZIO PARTITA",
          team: "Si parte!",
          scorer: "Calcio d’inizio",
          minute: "1'",
          score: "",
        }),
      r.halftime &&
        !h.half &&
        f &&
        avvisi.push({
          ...g,
          id: a.id + ":half",
          label: "INTERVALLO",
          team: "Fine primo tempo",
          scorer: "Risultato al 45’",
          minute: "45’",
        }),
      r.final &&
        h.state === "in" &&
        d === "post" &&
        avvisi.push({
          ...g,
          id: a.id + ":final",
          label: "FINALE",
          team: "Partita terminata",
          scorer: "Risultato finale",
          minute: "90’",
        }),
      r.red)
    )
      for (let e of p) {
        let t = chiaveCartellino(e);
        if (h.reds.has(t)) continue;
        let n = [o, s].find((t) => String(t?.team?.id) === String(e.team?.id))?.team;
        avvisi.push({
          ...g,
          id: a.id + ":red:" + t,
          label: "ESPULSIONE",
          team: "Cartellino rosso" + (n ? " · " + nomeSquadra(n) : ""),
          scorer: e.athletesInvolved?.[0]?.displayName || "Giocatore non indicato",
          minute: e.clock?.displayValue || "",
        });
      }
    n.set(a.id, {
      state: d,
      half: f,
      reds: m,
    });
  }
  return avvisi;
}

export async function mostraNotifica(e) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    let t =
        (e.test ? "Prova avviso gol" : e.label ? e.team : "GOL! " + e.team) +
        (e.minute && !e.test ? " · " + e.minute : ""),
      n = {
        body: [e.match + (e.score ? "  " + e.score : ""), e.scorer].filter(Boolean).join(" · "),
        tag: e.id,
        icon: risorsa("icon-192.png"),
        badge: risorsa("icon-192.png"),
        data: {
          fixtureId: e.fixtureId,
        },
        vibrate: [200, 100, 200],
      },
      r = await navigator.serviceWorker?.getRegistration();
    r ? await r.showNotification(t, n) : new Notification(t, n);
  } catch {}
}

export const CHIAVE_STORICO_GOL = "cl-goal-history";

export function leggiStoricoGol() {
  let e = new Map();
  try {
    if (typeof localStorage > "u") return e;
    let t = JSON.parse(localStorage.getItem(CHIAVE_STORICO_GOL) || "null");
    if (!t || Date.now() - t.t > 20 * 6e4) return e;
    for (let [n, r] of t.e)
      e.set(n, {
        home: r.home,
        away: r.away,
        state: r.state,
        seenGoals: new Set(r.seen),
        notified: new Set(r.notified),
      });
  } catch {}
  return e;
}

export function salvaStoricoGol(e) {
  try {
    localStorage.setItem(
      CHIAVE_STORICO_GOL,
      JSON.stringify({
        t: Date.now(),
        e: [...e].map(([e, t]) => [
          e,
          {
            home: t.home,
            away: t.away,
            state: t.state,
            seen: [...t.seenGoals],
            notified: [...t.notified],
          },
        ]),
      }),
    );
  } catch {}
}

export const audioGolAttivo = () => {
  try {
    return localStorage.getItem("cl-audio-gol") !== "0";
  } catch {
    return true;
  }
};
