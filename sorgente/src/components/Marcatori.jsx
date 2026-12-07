import { nomeSquadra } from "../lib/nomi";
import { casaTrasferta, competizione, statoPartita, valorePunteggio } from "../lib/partite";

export function Marcatori({ event, fallback = [] }) {
  if (!event || statoPartita(event) === "pre") return null;
  let n = (
    (competizione(event)?.details?.some((e) => e.scoringPlay) ? competizione(event).details : fallback) || []
  ).filter((e) => e.scoringPlay === true && !e.shootout);
  return n.length ? (
    <div className="scorers" aria-label="Marcatori">
      <span className="scorers-heading">MARCATORI</span>
      {n.map((t, n) => {
        let r = t.athletesInvolved?.[0] || t.participants?.[0]?.athlete,
          i = r?.displayName || r?.fullName || "Marcatore non disponibile",
          a = competizione(event)?.competitors?.find((e) => String(e.team?.id) === String(t.team?.id))?.team;
        return (
          <div key={t.id || n} className="scorer">
            <time>{t.clock?.displayValue || "–"}</time>
            <b>
              {i}
              {t.ownGoal ? " (aut.)" : t.penaltyKick ? " (rig.)" : ""}
            </b>
            {a && <small>{nomeSquadra(a)}</small>}
          </div>
        );
      })}
    </div>
  ) : (
    <div className="scorers no-goals">
      {casaTrasferta(event).reduce((e, t) => e + (Number(valorePunteggio(t?.score)) || 0), 0)
        ? "Marcatori non ancora disponibili dalla fonte"
        : "Nessun gol"}
    </div>
  );
}
