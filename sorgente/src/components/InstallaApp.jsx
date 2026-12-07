import { useEffect, useState } from "react";
import { risorsa } from "../config";

export function InstallaApp() {
  let [richiestaInstallazione, setRichiestaInstallazione] = useState(null),
    [installata, setInstallata] = useState(false);
  return (
    useEffect(() => {
      "serviceWorker" in navigator && navigator.serviceWorker.register(risorsa("sw.js")).catch(() => {}),
        window.matchMedia("(display-mode: standalone)").matches && setInstallata(true);
      let e = (e) => {
          e.preventDefault(), setRichiestaInstallazione(e);
        },
        n = () => {
          setInstallata(true), setRichiestaInstallazione(null);
        };
      return (
        window.addEventListener("beforeinstallprompt", e),
        window.addEventListener("appinstalled", n),
        () => {
          window.removeEventListener("beforeinstallprompt", e), window.removeEventListener("appinstalled", n);
        }
      );
    }, []),
    installata || !richiestaInstallazione ? null : (
      <button
        className="install-app"
        onClick={async () => {
          richiestaInstallazione.prompt(),
            await richiestaInstallazione.userChoice,
            setRichiestaInstallazione(null);
        }}
      >
        ⤓ Installa app
      </button>
    )
  );
}

export default InstallaApp;
