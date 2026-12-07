import { Bandiera } from "./Bandiera";
import { risorsa } from "../config";
import { CAMPIONATI } from "../lib/campionati";
import { statoPartita } from "../lib/partite";

export function Home({ dayEvents, onOpenLeague, onOpenToday }) {
  let inCorso = dayEvents.filter((e) => statoPartita(e) === "in").length;
  return (
    <div className="landing">
      <section className="lp-clean">
        <h1>
          CRONA<span>GOL</span>
        </h1>
        <p>Risultati e cronaca in diretta</p>
        <button className="lp-enter" onClick={onOpenToday}>
          {inCorso > 0 ? (
            <>
              <i className="lp-dot" />
              {inCorso} {inCorso === 1 ? "partita" : "partite"}
              {" in corso · Entra"}
            </>
          ) : (
            "Entra · partite di oggi"
          )}
        </button>
        <nav className="lp-clean-comps" aria-label="Competizioni">
          {CAMPIONATI.map((e) => (
            <button key={e.id} onClick={() => onOpenLeague(e.id)}>
              <Bandiera league={e.id} />
              {e.name}
            </button>
          ))}
        </nav>
      </section>
      <small className="lp-clean-foot">
        {"Dati ESPN · "}
        <a href={risorsa("audio/crediti-gol.txt")} target="_blank" rel="noreferrer">
          Crediti audio
        </a>
        <span className="copyright">
          {"© "}
          {new Date().getFullYear()}
          {" ciuffa62 · Cronagol"}
        </span>
      </small>
    </div>
  );
}
