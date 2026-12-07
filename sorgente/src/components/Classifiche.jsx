import { useEffect, useRef, useState } from "react";
import { Bandiera } from "./Bandiera";
import { CAMPIONATI } from "../lib/campionati";
import { caricaClassifica } from "../lib/espn";

export const COLONNE_CLASSIFICA = [
  ["position", "Pos.", "Posizione"],
  ["name", "Squadra", "Squadra"],
  ["points", "Pt", "Punti"],
  ["played", "G", "Partite giocate"],
  ["won", "V", "Vittorie"],
  ["drawn", "N", "Pareggi"],
  ["lost", "P", "Sconfitte"],
  ["goalsFor", "GF", "Gol fatti"],
  ["goalsAgainst", "GS", "Gol subiti"],
  ["difference", "DR", "Differenza reti"],
];

export function Classifiche({ league, visible, resetKey = 0 }) {
  let [classifiche, setClassifiche] = useState({}),
    [errori, setErrori] = useState({}),
    [caricamento, setCaricamento] = useState(true),
    rifPannello = useRef(null),
    rifSezioni = useRef({});
  useEffect(() => {
    rifPannello.current?.scrollTo({
      top: 0,
    });
  }, [league, visible, resetKey]);
  let aggiorna = useRef(async () => {});
  return (
    useEffect(() => {
      let e = true,
        t = false;
      async function n() {
        if (!t) {
          (t = true), e && setCaricamento(true);
          try {
            await Promise.all(
              CAMPIONATI.map(async (t) => {
                try {
                  let n = await caricaClassifica(t.id);
                  e &&
                    (setClassifiche((e) => ({
                      ...e,
                      [t.id]: n,
                    })),
                    setErrori((e) => ({
                      ...e,
                      [t.id]: "",
                    })));
                } catch (n) {
                  e &&
                    setErrori((e) => ({
                      ...e,
                      [t.id]: n instanceof Error ? n.message : "Classifica non disponibile",
                    }));
                }
              }),
            );
          } finally {
            (t = false), e && setCaricamento(false);
          }
        }
      }
      (aggiorna.current = n), n();
      let r = setInterval(() => void n(), 3e5);
      return () => {
        (e = false), clearInterval(r);
      };
    }, []),
    (
      <div
        hidden={!visible}
        ref={rifPannello}
        className="standings-panel"
        role="region"
        aria-label="Classifiche dei campionati"
        tabIndex={0}
      >
        <div className="standings-explainer">
          <div>
            <b>Classifiche della stagione in corso</b>
            <p>
              Controllo automatico ogni 30 secondi. Posizioni e punti seguono gli aggiornamenti di ESPN, che
              può recepire i risultati dopo il termine delle partite.
            </p>
          </div>
          <button disabled={caricamento} onClick={() => void aggiorna.current()}>
            {caricamento ? "Aggiornamento…" : "Aggiorna classifiche"}
          </button>
        </div>
        {CAMPIONATI.filter((t) => league === "all" || t.id === league).map((e) => {
          let t = classifiche[e.id],
            n = errori[e.id];
          return (
            <section
              key={e.id}
              className="standing-league"
              ref={(t) => {
                rifSezioni.current[e.id] = t;
              }}
              aria-label={"Classifica " + e.name}
            >
              <div className="standing-heading">
                <h3>
                  {e.name}{" "}
                  <small className="country-label">
                    <Bandiera league={e.id} />
                    {e.country}
                  </small>
                </h3>
                <span>{t ? "Stagione " + t.season : e.country}</span>
              </div>
              {n && (
                <p className="standings-error" role="status">
                  {n}
                  {t ? " I dati precedenti restano visibili." : ""}
                </p>
              )}
              {t ? (
                <>
                  <div
                    className="standings-table-wrap"
                    tabIndex={0}
                    role="region"
                    aria-label={"Tabella classifica " + e.name}
                  >
                    <table className="standings-table">
                      <caption className="sr-only">
                        {"Classifica "}
                        {e.name}
                        {" · Stagione "}
                        {t.season}
                      </caption>
                      <thead>
                        <tr>
                          {COLONNE_CLASSIFICA.map(([e, t, n]) => (
                            <th key={e} scope="col" className={e === "name" ? "club-column" : ""}>
                              <abbr title={n}>{t}</abbr>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {t.rows.map((e) => (
                          <tr key={e.id}>
                            {COLONNE_CLASSIFICA.map(([t]) =>
                              t === "name" ? (
                                <th key={t} scope="row" className="club-column">
                                  {e.logo && <img src={e.logo} alt="" loading="lazy" />}
                                  <span>{e.name}</span>
                                </th>
                              ) : (
                                <td key={t} className={t === "points" ? "standing-points" : ""}>
                                  {e[t]}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="standing-received">
                    {"Dati ricevuti: "}
                    {new Intl.DateTimeFormat("it-IT", {
                      timeZone: "Europe/Rome",
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    }).format(new Date(t.retrievedAt))}
                    {" · "}
                    {t.rows.length}
                    {" squadre · "}
                    <a
                      href={"https://www.espn.com/soccer/standings/_/league/" + e.id}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Verifica su ESPN
                    </a>
                  </p>
                </>
              ) : (
                <div className="empty">
                  {n ? (
                    <p>Riprovo automaticamente al prossimo controllo.</p>
                  ) : (
                    <>
                      <div className="spinner" />
                      <p>Caricamento classifica…</p>
                    </>
                  )}
                </div>
              )}
            </section>
          );
        })}
        <p className="standings-legend">
          Pt: punti · G: giocate · V: vittorie · N: pareggi · P: sconfitte · GF: gol fatti · GS: gol subiti ·
          DR: differenza reti.
        </p>
      </div>
    )
  );
}
