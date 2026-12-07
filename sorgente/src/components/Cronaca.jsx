import { useEffect, useState } from "react";
import { cronacaTradotta } from "../lib/cronaca";

export function Cronaca({ entries, match, scheduled, clock = "" }) {
  let [ordine, setOrdine] = useState("recent");
  useEffect(() => setOrdine("recent"), [match]);
  let voci = cronacaTradotta(entries),
    vociOrdinate = ordine === "start" ? voci : [...voci].reverse();
  return (
    <div className="commentary">
      <div className="commentary-heading">
        <div>
          <h4>Cronaca minuto per minuto</h4>
          <span>
            {voci.length}
            {" aggiornamenti disponibili"}
          </span>
          {clock &&
            (() => {
              let t = [...entries].reverse().find((e) => e?.time?.displayValue)?.time?.displayValue;
              return t ? (
                <p className="commentary-clock">
                  {"Partita al "}
                  <b>{clock}</b>
                  {" · ultima azione al "}
                  <b>{t}</b>
                </p>
              ) : null;
            })()}
        </div>
        <div className="commentary-order" aria-label="Ordine della cronaca">
          <button className={ordine === "start" ? "active" : ""} onClick={() => setOrdine("start")}>
            Dall’inizio
          </button>
          <button className={ordine === "recent" ? "active" : ""} onClick={() => setOrdine("recent")}>
            Più recenti
          </button>
        </div>
      </div>
      {voci.length ? (
        <>
          <p className="formation-note">
            Tutte le voci di cronaca ricevute da ESPN, in italiano. Gli intervalli fra le azioni dipendono
            dalla copertura della fonte.
          </p>
          <div className="commentary-list">
            {vociOrdinate.map((e, t) => (
              <article
                key={e.id + "-" + t}
                className={"commentary-row" + (e.kind === "goal" || /^Gol/.test(e.label) ? " is-goal" : "")}
              >
                <time>{e.minute}</time>
                <div>
                  <h5>
                    {(e.kind === "goal" || /^Gol/.test(e.label)) && (
                      <span className="goal-icon" aria-hidden="true">
                        ⚽
                      </span>
                    )}
                    {(e.kind === "yellow" || e.kind === "red") && (
                      <span className={"card-icon " + e.kind} aria-hidden="true" />
                    )}
                    {e.label}
                    {e.team && (
                      <span>
                        {" · "}
                        {e.team}
                      </span>
                    )}
                  </h5>
                  {e.kind === "substitution" ? (
                    <div className="substitution-players">
                      <p>
                        <span className="in-label">ENTRA</span>
                        <strong>
                          {e.playerIn || "Giocatore non indicato"}
                          {e.team && (
                            <span className="player-team">
                              {" ("}
                              {e.team})
                            </span>
                          )}
                        </strong>
                      </p>
                      <p>
                        <span className="out-label">ESCE</span>
                        <strong>
                          {e.playerOut || "Giocatore non indicato"}
                          {e.team && (
                            <span className="player-team">
                              {" ("}
                              {e.team})
                            </span>
                          )}
                        </strong>
                      </p>
                    </div>
                  ) : (
                    <p>{e.text}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="empty">
          <h4>{scheduled ? "La partita deve ancora iniziare" : "Cronaca non disponibile dalla fonte"}</h4>
          <p>
            {scheduled
              ? "La cronaca apparirà qui quando la fonte inizierà a trasmetterla."
              : "La fonte non ha fornito la cronaca di questa partita. Gli eventi principali restano nella scheda Eventi."}
          </p>
        </div>
      )}
    </div>
  );
}
