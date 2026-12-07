import { useEffect, useState } from "react";
import { STATICO } from "../config";
import { CAMPIONATI_NAZIONALI } from "../lib/campionati";
import { nomeSquadra } from "../lib/nomi";

export function SceltaSquadra({ value, onChange }) {
  let [squadre, setSquadre] = useState([]),
    [nonDisponibile, setNonDisponibile] = useState(false);
  useEffect(() => {
    let e = true;
    return (
      Promise.allSettled(
        CAMPIONATI_NAZIONALI.map(async (e) => {
          if (!STATICO)
            try {
              let t = await fetch("/api/squadre?league=" + e.id, {
                signal: AbortSignal.timeout(2e4),
              });
              if (t.ok) {
                let e = await t.json();
                if (e.teams?.length) return e.teams;
              }
            } catch {}
          let t = await fetch("https://site.api.espn.com/apis/v2/sports/soccer/" + e.id + "/standings", {
            signal: AbortSignal.timeout(15e3),
          });
          if (!t.ok) throw Error();
          return ((await t.json()).children || [])
            .flatMap((e) => e.standings?.entries || [])
            .map((t) => ({
              id: String(t.team.id),
              name: nomeSquadra(t.team),
              league: e.id,
              logo: t.team.logos?.[0]?.href,
            }));
        }),
      ).then((t) => {
        if (!e) return;
        let n = t.flatMap((e) => (e.status === "fulfilled" ? e.value : []));
        n.length || setNonDisponibile(true), setSquadre(n);
      }),
      () => {
        e = false;
      }
    );
  }, []);
  let opzioni = value && !squadre.some((t) => t.id === value.id) ? [value, ...squadre] : squadre;
  return (
    <label className="favorite-picker">
      <span>★ La mia squadra</span>
      <select
        value={value?.id || ""}
        onChange={(e) => {
          let n = opzioni.find((t) => t.id === e.target.value);
          onChange(
            n
              ? {
                  id: n.id,
                  name: n.name,
                  league: n.league,
                  logo: n.logo,
                }
              : null,
          );
        }}
      >
        <option value="">
          {squadre.length || value ? "Nessuna" : nonDisponibile ? "Elenco non disponibile" : "Caricamento…"}
        </option>
        {CAMPIONATI_NAZIONALI.map((e) => {
          let t = opzioni.filter((t) => t.league === e.id).sort((e, t) => e.name.localeCompare(t.name, "it"));
          return t.length ? (
            <optgroup key={e.id} label={e.name}>
              {t.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </optgroup>
          ) : null;
        })}
      </select>
    </label>
  );
}
