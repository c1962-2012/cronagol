// Eventi della partita (gol, cartellini, cambi) presi da ESPN e tradotti in italiano.
import { nomeItaliano } from "./nomi";

export function normalizzaEvento(e) {
  let tipo = String(e.type?.type || e.type?.text || "")
      .toLowerCase()
      .replace(/\s+/g, "-"),
    testo = String(e.text || ""),
    doppioGiallo =
      /second.?yellow|yellow.?red/.test(tipo) ||
      /^Second yellow card to /i.test(testo) ||
      /shown (?:the |a )?second yellow card/i.test(testo),
    genere =
      doppioGiallo ||
      /red.?card/.test(tipo) ||
      e.redCard === true ||
      /shown (?:the |a )?red card/i.test(testo)
        ? "red"
        : /yellow.?card/.test(tipo) || e.yellowCard === true || /shown (?:the |a )?yellow card/i.test(testo)
          ? "yellow"
          : /substitution/.test(tipo) || /^Substitution,/i.test(testo)
            ? "substitution"
            : e.scoringPlay
              ? "goal"
              : "other",
    partecipanti = (e.participants || [])
      .map((e) => e.athlete?.displayName || e.athlete?.fullName)
      .filter(Boolean),
    coinvolti = (e.athletesInvolved || []).map((e) => e.displayName || e.fullName).filter(Boolean),
    cambio = testo
      .replace(/ because of an injury\.?$/i, "")
      .match(/^Substitution,\s*(.+?)\.\s*(.+?) replaces (.+?)\.?$/i),
    cartellino = testo.match(/^(?:Second yellow card to )?(.+?) \(([^)]+)\)(?: is shown| for |\.|$)/i),
    squadraTesto = cambio?.[1] || (genere === "yellow" || genere === "red" ? cartellino?.[2] : null),
    infortunio = testo.match(/because of an injury\s+(.+?)\s*\(([^)]+)\)/i),
    etichetta =
      {
        red: doppioGiallo ? "Espulsione per doppia ammonizione" : "Cartellino rosso",
        yellow: "Cartellino giallo",
        substitution: "Sostituzione",
        goal: e.ownGoal ? "Autogol" : e.penaltyKick ? "Gol su rigore" : "Gol",
      }[genere] || "Evento di partita",
    descrizione = "";
  return (
    genere === "other" &&
      (tipo.includes("end-regular") ||
      tipo.includes("end-2nd") ||
      tipo === "end-match" ||
      tipo.includes("full-time")
        ? ((etichetta = "Fine partita"), (descrizione = "Partita terminata."))
        : tipo.includes("halftime") || tipo.includes("half-time")
          ? ((etichetta = "Intervallo"), (descrizione = "Si è concluso il primo tempo."))
          : tipo.includes("kickoff") || tipo.includes("kick-off")
            ? ((etichetta = "Calcio d’inizio"), (descrizione = "È iniziata la partita."))
            : tipo.includes("start-2nd")
              ? ((etichetta = "Inizio secondo tempo"), (descrizione = "È iniziato il secondo tempo."))
              : tipo.includes("end-delay")
                ? ((etichetta = "Ripresa del gioco"),
                  (descrizione = "Il gioco è ripreso dopo l’interruzione."))
                : tipo.includes("start-delay")
                  ? ((etichetta = "Interruzione"),
                    (descrizione = infortunio
                      ? "Gioco interrotto per un infortunio a " +
                        infortunio[1] +
                        " (" +
                        (e.team?.displayName || infortunio[2]) +
                        ")."
                      : /injury/i.test(testo)
                        ? "Gioco interrotto per un infortunio."
                        : "Gioco momentaneamente interrotto."))
                  : tipo.includes("penalty")
                    ? (etichetta = tipo.includes("saved")
                        ? "Rigore parato"
                        : tipo.includes("miss")
                          ? "Rigore sbagliato"
                          : tipo.includes("award")
                            ? "Rigore assegnato"
                            : tipo.includes("goal")
                              ? "Gol su rigore"
                              : "Calcio di rigore")
                    : tipo.includes("var")
                      ? ((etichetta = "Controllo VAR"),
                        (descrizione = "Decisione sottoposta a verifica video."))
                      : tipo.includes("offside")
                        ? (etichetta = "Fuorigioco")
                        : tipo.includes("corner")
                          ? (etichetta = "Calcio d’angolo")
                          : tipo.includes("foul")
                            ? (etichetta = "Fallo")
                            : tipo.includes("shot")
                              ? (etichetta = "Tiro")
                              : tipo.includes("extra-time")
                                ? (etichetta = "Tempi supplementari")
                                : tipo.includes("shootout") && (etichetta = "Calci di rigore")),
    {
      id: e.id,
      kind: genere,
      label: etichetta,
      description: nomeItaliano(descrizione),
      minute: e.clock?.displayValue || (tipo.includes("kickoff") ? "0′" : "Minuto non disponibile"),
      player:
        partecipanti[0] ||
        coinvolti[0] ||
        (genere === "yellow" || genere === "red" ? cartellino?.[1] : null) ||
        infortunio?.[1] ||
        null,
      playerIn: (genere === "substitution" && (cambio?.[2] || partecipanti[0])) || null,
      playerOut: (genere === "substitution" && (cambio?.[3] || partecipanti[1])) || null,
      team:
        e.team?.displayName || squadraTesto ? nomeItaliano(e.team?.displayName || squadraTesto || "") : null,
      teamId: String(e.team?.id || ""),
      secondYellow: doppioGiallo,
    }
  );
}

export function eventiPartita(e = [], t = [], n = []) {
  let r = (e) => {
      let t = normalizzaEvento(e),
        r =
          n.find((e) => t.teamId && String(e.team?.id) === t.teamId) ||
          n.find((e) =>
            [e.team?.displayName, e.team?.shortDisplayName, e.team?.name]
              .filter(Boolean)
              .some((e) => nomeItaliano(e).toLowerCase() === String(t.team || "").toLowerCase()),
          );
      return {
        ...t,
        team: r ? nomeItaliano(r.team.shortDisplayName || r.team.displayName || r.team.name) : t.team,
        teamId: r ? String(r.team.id) : t.teamId,
      };
    },
    i = new Map(t.filter((e) => e.play?.id).map((e, t) => [String(e.play.id), Number(e.sequence ?? t)])),
    a = new Set(),
    o = new Set(),
    s = [],
    c = -1,
    l = (e) => [e.kind, e.minute, e.teamId || e.team, e.playerIn || e.player, e.playerOut].join("|");
  return (
    e.forEach((e, t) => {
      let n = r(e),
        u = String(e.id || "");
      u && a.add(u), o.add(l(n));
      let d = u && i.has(u) ? i.get(u) : c + 0.001;
      (c = d),
        s.push({
          ...n,
          order: d,
          key: u || "event-" + t,
        });
    }),
    t.forEach((e, t) => {
      let n = {
          ...e.play,
          text: e.text || e.play?.text,
          clock: e.time || e.play?.clock,
        },
        i = r(n);
      if (!["substitution", "yellow", "red"].includes(i.kind)) return;
      let c = String(n.id || "");
      (c && a.has(c)) ||
        o.has(l(i)) ||
        (c && a.add(c),
        o.add(l(i)),
        s.push({
          ...i,
          order: Number(e.sequence ?? t),
          key: c || "commentary-" + t,
        }));
    }),
    s.sort((e, t) => e.order - t.order)
  );
}

export function cartelliniPerSquadra(e, t = []) {
  let n = e.filter((e) => e.kind === "yellow" || e.kind === "red"),
    r = new Set(),
    i = ["home", "away"].map((e) => {
      let i = t.find((t) => t.homeAway === e)?.team,
        a = String(i?.id || e),
        o = [i?.shortDisplayName, i?.displayName, i?.name]
          .filter(Boolean)
          .map((e) => nomeItaliano(e).toLowerCase()),
        s = n.filter((e) =>
          e.teamId ? e.teamId === String(i?.id) : o.includes(String(e.team || "").toLowerCase()),
        );
      return (
        s.forEach((e) => r.add(e)),
        {
          id: a,
          team: i,
          cards: s,
        }
      );
    }),
    a = n.filter((e) => !r.has(e));
  return (
    a.length &&
      i.push({
        id: "unknown",
        team: {
          displayName: "Squadra non indicata dalla fonte",
        },
        cards: a,
      }),
    i
  );
}
