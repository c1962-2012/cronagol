import { Stemma } from "./Stemma";
import { testoInizioPartita } from "../lib/date";
import { cartelliniPerSquadra } from "../lib/eventi";
import { nomeSquadra } from "../lib/nomi";

export function Eventi({ normalized, filter, onFilter, competitors, kickoff }) {
  let FILTRI = [
      ["all", "Tutti"],
      ["substitution", "Cambi"],
      ["yellow", "Gialli"],
      ["red", "Rossi"],
    ],
    visibili = normalized.filter((e) => filter === "all" || e.kind === filter).reverse(),
    tuttiCartellini = cartelliniPerSquadra(normalized, competitors),
    gruppiCartellini = cartelliniPerSquadra(visibili, competitors).map((e) => ({
      ...e,
      totalCards: tuttiCartellini.find((t) => t.id === e.id)?.cards || [],
    })),
    cartellini = visibili.filter((e) => e.kind === "yellow" || e.kind === "red"),
    altriEventi = visibili.filter((e) => e.kind !== "yellow" && e.kind !== "red"),
    mostraCartellini = cartellini.length > 0 || filter === "yellow" || filter === "red";
  return (
    <>
      <nav className="event-filters" aria-label="Filtra eventi">
        {FILTRI.map(([e, r]) => (
          <button
            key={e}
            aria-pressed={filter === e}
            className={filter === e ? "active" : ""}
            onClick={() => onFilter(e)}
          >
            {r}
          </button>
        ))}
      </nav>
      <p className="formation-note">
        Cartellini separati per squadra. Minuti e giocatori ricevuti da ESPN, incluso il recupero.
      </p>
      {mostraCartellini && (
        <section className="team-cards-section" aria-label="Cartellini separati per squadra">
          <h4>Cartellini per squadra</h4>
          {kickoff && <p className="kickoff-note">{testoInizioPartita(kickoff)}</p>}
          <div className="team-cards-grid">
            {gruppiCartellini.map((e) => (
              <section
                key={e.id}
                className="team-cards-group"
                aria-label={"Cartellini " + nomeSquadra(e.team)}
              >
                <header className="team-cards-heading">
                  <Stemma team={e.team} />
                  <h5>{nomeSquadra(e.team)}</h5>
                </header>
                <div className="team-cards-counts">
                  <span>
                    <i className="card-icon yellow" aria-hidden="true" />
                    {e.totalCards.filter((e) => e.kind === "yellow").length}
                    {" gialli"}
                  </span>
                  <span>
                    <i className="card-icon red" aria-hidden="true" />
                    {e.totalCards.filter((e) => e.kind === "red").length}
                    {" rossi"}
                  </span>
                </div>
                {e.cards.length ? (
                  e.cards.map((e) => (
                    <article key={e.key} className="team-card-row">
                      <time>{e.minute}</time>
                      <i className={"card-icon " + e.kind} aria-hidden="true" />
                      <div>
                        <b>{e.player || "Giocatore non indicato"}</b>
                        <p>{e.label}</p>
                      </div>
                    </article>
                  ))
                ) : (
                  <p className="team-cards-empty">
                    {kickoff
                      ? "Non ancora iniziata: i cartellini compariranno qui durante la gara."
                      : filter === "yellow"
                        ? "Nessun giallo disponibile"
                        : filter === "red"
                          ? "Nessun rosso disponibile"
                          : "Nessun cartellino disponibile"}
                  </p>
                )}
              </section>
            ))}
          </div>
        </section>
      )}
      {altriEventi.length ? (
        <>
          {cartellini.length > 0 && <h4 className="other-events-heading">Gol, cambi e altri eventi</h4>}
          <div className="timeline">
            {altriEventi.map((e, t) => (
              <article key={e.key || e.id || t} className={"event-row event-" + e.kind}>
                <time>{e.minute}</time>
                <div className="event-info">
                  {e.team && e.kind !== "substitution" && (
                    <div className="event-team">
                      <span>Squadra:</span> <strong>{e.team}</strong>
                    </div>
                  )}
                  <div className="event-title">
                    <b>
                      {e.label}
                      {e.kind === "substitution" && (
                        <span className="event-title-team">
                          {" — "}
                          {e.team || "Squadra non indicata dalla fonte"}
                        </span>
                      )}
                    </b>
                  </div>
                  {e.kind === "substitution" ? (
                    <div className="substitution-players">
                      <p>
                        <span className="in-label">ENTRA</span>
                        <strong>
                          {e.playerIn || "Giocatore non disponibile"}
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
                          {e.playerOut || "Giocatore non disponibile"}
                          {e.team && (
                            <span className="player-team">
                              {" ("}
                              {e.team})
                            </span>
                          )}
                        </strong>
                      </p>
                      {(!e.playerIn || !e.playerOut) && (
                        <small>Alcuni nomi non sono ancora disponibili dalla fonte.</small>
                      )}
                    </div>
                  ) : e.kind === "other" && e.description ? (
                    <p>{e.description}</p>
                  ) : e.player ? (
                    <p className="event-player">{e.player}</p>
                  ) : e.description ? (
                    <p>{e.description}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        !mostraCartellini && (
          <div className="empty">
            {kickoff ? (
              <>
                <h4>{testoInizioPartita(kickoff)}</h4>
                <p>
                  {filter === "substitution" ? "Le sostituzioni" : "Gol, cambi e cartellini"}
                  {" compariranno qui durante la gara."}
                </p>
              </>
            ) : (
              <>
                <h4>
                  {filter === "substitution"
                    ? "Nessuna sostituzione disponibile"
                    : "Nessun evento disponibile"}
                </h4>
                <p>Gli eventi compariranno quando ricevuti dalla fonte.</p>
              </>
            )}
          </div>
        )
      )}
    </>
  );
}
