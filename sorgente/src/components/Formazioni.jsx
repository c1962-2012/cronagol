import { Stemma } from "./Stemma";
import { nomeSquadra } from "../lib/nomi";

export function Formazioni({ rosters, competitors }) {
  let RUOLI = {
    G: "Portiere",
    GK: "Portiere",
    D: "Difensore",
    M: "Centrocampista",
    SUB: "Riserva",
    CD: "Difensore",
    "CD-L": "Difensore",
    "CD-R": "Difensore",
    LB: "Terzino sinistro",
    RB: "Terzino destro",
    LWB: "Esterno sinistro",
    RWB: "Esterno destro",
    DM: "Mediano",
    CM: "Centrocampista",
    "CM-L": "Centrocampista",
    "CM-R": "Centrocampista",
    LM: "Esterno sinistro",
    RM: "Esterno destro",
    AM: "Trequartista",
    "AM-L": "Trequartista",
    "AM-R": "Trequartista",
    F: "Attaccante",
    CF: "Attaccante",
    "CF-L": "Attaccante",
    "CF-R": "Attaccante",
    LW: "Ala sinistra",
    RW: "Ala destra",
    "F-L": "Ala sinistra",
    "F-R": "Ala destra",
  };
  return (
    <section className="initial-lineups">
      <h3>Formazioni iniziali</h3>
      <p className="formation-note">
        Gli undici scelti per il calcio d’inizio restano qui anche dopo le sostituzioni. Panchine separate per
        ciascuna squadra.
      </p>
      <div className="lineups">
        {["home", "away"].map((r) => {
          let i = competitors.find((e) => e.homeAway === r),
            a = rosters.find((e) => e.homeAway === r || String(e.team?.id) === String(i?.team?.id)),
            o = (a?.roster || []).filter((e) => e.starter === true),
            s = (a?.roster || []).filter((e) => e.starter === false),
            c = (e, t, r = false) => (
              <div key={e.athlete?.id || t} className={"player " + (r ? "bench" : "")}>
                <span>{e.jersey || "–"}</span>
                <div>
                  <b>{e.athlete?.displayName || e.athlete?.fullName || "Nome non disponibile"}</b>
                  <small>{RUOLI[e.position?.abbreviation] || "Ruolo non indicato"}</small>
                </div>
                {(e.subbedOut === true || e.subbedOut?.didSub === true) && <em>Uscito</em>}
                {r && (e.subbedIn === true || e.subbedIn?.didSub === true) && <em>Entrato</em>}
              </div>
            );
          return (
            <section
              key={r}
              className="lineup-team"
              aria-label={"Formazione iniziale " + nomeSquadra(a?.team || i?.team)}
            >
              <div className="lineup-title">
                <Stemma team={a?.team || i?.team} />
                <b>{nomeSquadra(a?.team || i?.team)}</b>
                <span>{a?.formation ? "Modulo " + a.formation : ""}</span>
                {a?.source && (
                  <small className="lineup-source">
                    {"Formazione ufficiale da "}
                    {a.source}
                    {" · ESPN non l’ha ancora"}
                  </small>
                )}
              </div>
              <h4>
                {"TITOLARI INIZIALI · "}
                {o.length}/11
              </h4>
              {o.length ? (
                o.map((e, t) => c(e, t))
              ) : (
                <p className="lineup-missing">
                  {
                    "Formazione non ancora arrivata da ESPN (di solito arriva pochi minuti dopo l’annuncio ufficiale; qui compare da sola). "
                  }
                  <a
                    className="lineup-news"
                    href={
                      "https://www.google.com/search?tbm=nws&q=" +
                      encodeURIComponent(
                        competitors.map((e) => nomeSquadra(e.team)).join(" ") + " formazioni ufficiali",
                      )
                    }
                    target="_blank"
                    rel="noopener"
                  >
                    📰 Leggi subito le formazioni ufficiali
                  </a>
                </p>
              )}
              {o.length > 0 && o.length < 11 && (
                <p className="lineup-missing">
                  {"La fonte ha fornito solo "}
                  {o.length}
                  {" titolari su 11."}
                </p>
              )}
              <h4>
                {"PANCHINA · "}
                {s.length}
              </h4>
              {s.length ? (
                s.map((e, t) => c(e, t, true))
              ) : (
                <p className="lineup-missing">Panchina non ancora fornita dalla fonte.</p>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
