import { useEffect, useRef, useState } from "react";
import { risorsa } from "../config";

export const linkSaveThatSecond = () =>
  (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? "http://localhost:8767/semplice/index.html"
    : "https://c1962-2012.github.io/savethatsecond/") +
  "?da=calcio&torna=" +
  encodeURIComponent(location.origin + location.pathname);

export const linkSlidingDoors = () =>
  typeof location < "u" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? "http://localhost:8765/"
    : "https://c1962-2012.github.io/sliding-doors/";

export const APP_COLLEGATE = {
  sts: {
    name: "Save That Second",
    icon: "sts-icona.png",
  },
  sd: {
    name: "Sliding Doors",
    icon: "sliding-doors-icona.png",
  },
};

export const indirizzoFidato = (e) =>
  /^https:\/\/c1962-2012\.github\.io\/|^http:\/\/localhost(:\d+)?\//.test(e);

export function AppCollegate() {
  let rifVideo = useRef(null),
    [muto, setMuto] = useState(true),
    [serveTocco, setServeTocco] = useState(false),
    VOLUME = 0.03,
    audioVoluto = () => {
      try {
        return localStorage.getItem("cl-reel-audio") !== "0";
      } catch {
        return true;
      }
    },
    rifRiproduci = useRef(() => {});
  useEffect(() => {
    let t = rifVideo.current;
    if (!t) return;
    t.volume = VOLUME;
    let r = false,
      c = (e) => {
        e.target?.closest?.(".reel-audio") || (u(), rifRiproduci.current());
      },
      l = () => {
        r ||
          ((r = true),
          setServeTocco(true),
          ["pointerdown", "keydown", "touchstart"].forEach((e) => window.addEventListener(e, c, true)));
      },
      u = () => {
        r &&
          ((r = false),
          setServeTocco(false),
          ["pointerdown", "keydown", "touchstart"].forEach((e) => window.removeEventListener(e, c, true)));
      },
      d = () => {
        if (((t.volume = VOLUME), !audioVoluto())) {
          u(), (t.muted = true), setMuto(true), t.play().catch(() => {});
          return;
        }
        (t.muted = false),
          t
            .play()
            .then(() => {
              t.muted || (setMuto(false), u());
            })
            .catch(() => {
              (t.muted = true), setMuto(true), t.play().catch(() => {}), l();
            });
      };
    rifRiproduci.current = d;
    let f = () => {
        (t.muted = true), setMuto(true);
      },
      p = () => {
        document.hidden ? f() : d();
      },
      m = () => {
        !document.hidden && t.muted && audioVoluto() && d();
      },
      h = (e) => {
        e.key === "cl-reel-audio" && (e.newValue === "0" ? f() : document.hidden || d());
      };
    return (
      document.addEventListener("visibilitychange", p),
      window.addEventListener("focus", m),
      window.addEventListener("pageshow", m),
      window.addEventListener("storage", h),
      d(),
      () => {
        u(),
          document.removeEventListener("visibilitychange", p),
          window.removeEventListener("focus", m),
          window.removeEventListener("pageshow", m),
          window.removeEventListener("storage", h);
      }
    );
  }, []);
  let cambiaAudioVideo = (t) => {
      t.stopPropagation(), t.preventDefault();
      let r = rifVideo.current;
      if (!r) return;
      let a = r.muted;
      try {
        localStorage.setItem("cl-reel-audio", a ? "1" : "0");
      } catch {}
      a ? rifRiproduci.current() : ((r.muted = true), setMuto(true), setServeTocco(false));
    },
    [ritorno, setRitorno] = useState(null),
    [linkSts, setLinkSts] = useState("https://c1962-2012.github.io/savethatsecond/?da=calcio");
  useEffect(() => {
    try {
      let e = new URLSearchParams(location.search),
        t = e.get("da") || "",
        n = e.get("torna") || "";
      APP_COLLEGATE[t] &&
        indirizzoFidato(n) &&
        (sessionStorage.setItem(
          "cl-torna",
          JSON.stringify({
            app: t,
            torna: n,
          }),
        ),
        e.delete("da"),
        e.delete("torna"),
        history.replaceState(null, "", location.pathname + (e.toString() ? "?" + e : "") + location.hash)),
        setLinkSts(linkSaveThatSecond());
      let r = JSON.parse(sessionStorage.getItem("cl-torna") || "null");
      r && APP_COLLEGATE[r.app] && indirizzoFidato(r.torna) && setRitorno(r);
    } catch {}
  }, []);
  let tornaIndietro = (e) => {
    if (ritorno) {
      e.preventDefault();
      try {
        window.close();
      } catch {}
      setTimeout(() => {
        window.closed || (location.href = ritorno.torna);
      }, 300);
    }
  };
  return (
    <>
      <p className="copyright-fixed">
        {"© "}
        {new Date().getFullYear()}
        {" ciuffa62 · Cronagol · Tutti i diritti riservati"}
      </p>
      <nav className="sts-links" aria-label="Le nostre app">
        <div className="brand-avanzi">
          <img src={risorsa("avanzi-di-calcio.jpg")} alt="Avanzi di Calcio" />
        </div>
        <div className="app-reel">
          <video
            ref={rifVideo}
            src="https://c1962-2012.github.io/savethatsecond/promo/reel-inglese.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              e.currentTarget.volume = VOLUME;
            }}
            onVolumeChange={(e) => {
              e.currentTarget.volume > VOLUME && (e.currentTarget.volume = VOLUME);
            }}
          />
          <button
            type="button"
            className="reel-audio"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={cambiaAudioVideo}
            aria-label={muto ? "Accendi audio del video" : "Spegni audio del video"}
          >
            {serveTocco ? "🔊 Tocca per l’audio" : muto ? "🔇 Audio spento" : "🔊 Audio acceso"}
          </button>
        </div>
        <a
          className="app-link sts-back from-sd"
          href={ritorno?.app === "sd" ? ritorno.torna : linkSlidingDoors()}
          target="_blank"
          rel="noopener"
          onClick={ritorno?.app === "sd" ? tornaIndietro : undefined}
        >
          <img src={risorsa(APP_COLLEGATE.sd.icon)} alt="" />
          <span>
            <b>{APP_COLLEGATE.sd.name}</b>
          </span>
        </a>
        <a
          className="app-link sts-go"
          href={ritorno?.app === "sts" ? ritorno.torna : linkSts}
          target="_blank"
          rel="noopener"
          onClick={ritorno?.app === "sts" ? tornaIndietro : undefined}
        >
          <img src={risorsa("sts-icona.png")} alt="" />
          <span>
            <b>Save That Second</b>
            <small>rivedi le dirette · prova gratis</small>
          </span>
        </a>
      </nav>
    </>
  );
}

export default AppCollegate;
