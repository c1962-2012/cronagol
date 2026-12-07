import { SceltaSquadra } from "./SceltaSquadra";
import { Stemma } from "./Stemma";
import { TIPI_AVVISO } from "../lib/avvisi";
import { nomeCampionato } from "../lib/campionati";
import { formattaData, ora } from "../lib/date";
import { nomeSquadra } from "../lib/nomi";
import { casaTrasferta, giocaSquadra, statoPartita, testoStato, valorePunteggio } from "../lib/partite";

export function BarraSquadra({
  favorite,
  onFavorite,
  only,
  onOnly,
  alerts,
  onAlerts,
  events,
  selected,
  onOpen,
}) {
  let partiteSquadra = favorite ? events.filter((t) => giocaSquadra(t, favorite.id)) : [],
    partitaSquadra =
      partiteSquadra.find((e) => statoPartita(e) === "in") ||
      partiteSquadra.find((e) => statoPartita(e) === "pre") ||
      [...partiteSquadra].reverse().find((e) => statoPartita(e) === "post"),
    [casa, trasferta] = casaTrasferta(partitaSquadra),
    inCorso = partitaSquadra && statoPartita(partitaSquadra) === "in",
    daGiocare = partitaSquadra && statoPartita(partitaSquadra) === "pre";
  return (
    <section className={"favorite-bar " + (favorite ? "has-team" : "")} aria-label="La mia squadra">
      <div className="favorite-controls">
        <SceltaSquadra value={favorite} onChange={onFavorite} />
      </div>
      {favorite &&
        (partitaSquadra ? (
          <button
            className={
              "favorite-match " +
              (selected === partitaSquadra.id ? "selected " : "") +
              (inCorso ? "inplay" : "")
            }
            onClick={() => onOpen(partitaSquadra.id)}
          >
            <span className={inCorso ? "live-pill" : "time-pill"}>
              {inCorso && <i />}
              {inCorso
                ? "IN DIRETTA · " + testoStato(partitaSquadra)
                : daGiocare
                  ? "PROSSIMA · " +
                    formattaData(partitaSquadra.date, {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    }) +
                    " " +
                    ora(partitaSquadra.date)
                  : "ULTIMA · " + testoStato(partitaSquadra)}
            </span>
            <span className="favorite-teams">
              <Stemma team={casa?.team} />
              <b>{nomeSquadra(casa?.team)}</b>
              <strong>
                {daGiocare ? "–" : (valorePunteggio(casa?.score) ?? "–")}
                {" – "}
                {daGiocare ? "–" : (valorePunteggio(trasferta?.score) ?? "–")}
              </strong>
              <b>{nomeSquadra(trasferta?.team)}</b>
              <Stemma team={trasferta?.team} />
            </span>
            <small>
              {nomeCampionato(partitaSquadra.__league)}
              {" · Apri"}
            </small>
          </button>
        ) : (
          <p className="favorite-empty">
            {"Nessuna partita di "}
            {favorite.name}
            {" in questa settimana. Usa le frecce per cambiare settimana."}
          </p>
        ))}
      {favorite && (
        <details className="fav-alerts">
          <summary>Avvisi ▾</summary>
          <div className="fav-alerts-box">
            <label className="favorite-only">
              <input type="checkbox" checked={only} onChange={(e) => onOnly(e.target.checked)} />
              Avvisi gol solo per le partite della mia squadra
            </label>
            <fieldset className="team-alerts">
              <legend>
                {"Avvisi per "}
                {favorite.name}:
              </legend>
              {TIPI_AVVISO.map(([e, t]) => (
                <label key={e}>
                  <input
                    type="checkbox"
                    checked={alerts[e]}
                    onChange={(t) =>
                      onAlerts({
                        ...alerts,
                        [e]: t.target.checked,
                      })
                    }
                  />
                  {t}
                </label>
              ))}
            </fieldset>
          </div>
        </details>
      )}
    </section>
  );
}
