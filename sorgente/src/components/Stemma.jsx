import { useState } from "react";

export function Stemma({ team, size = false }) {
  let [errore, setErrore] = useState(false),
    logo = team?.logo || team?.logos?.[0]?.href;
  return logo && !errore ? (
    <img className={"crest " + (size ? "large" : "")} src={logo} alt="" onError={() => setErrore(true)} />
  ) : (
    <span className={"crest fallback " + (size ? "large" : "")}>
      {team?.abbreviation?.slice(0, 3) || "•"}
    </span>
  );
}
