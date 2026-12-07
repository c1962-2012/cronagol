import { useState } from "react";

export function AvvisoGiraTelefono() {
  let [chiuso, setChiuso] = useState(false);
  return (
    <div className={"gira-telefono" + (chiuso ? " via" : "")} role="note">
      <span className="ic">📱</span>
      <span className="t">Gira il telefono in orizzontale per vedere tutta la app</span>
      <button type="button" aria-label="Chiudi avviso" onClick={() => setChiuso(true)}>
        ✕
      </button>
    </div>
  );
}
