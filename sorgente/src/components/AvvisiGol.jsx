import { useEffect, useRef, useState } from "react";
import { risorsa } from "../config";
import {
  AVVISI_PREDEFINITI,
  audioGolAttivo,
  avvisiSquadra,
  infoPartita,
  leggiStoricoGol,
  mostraNotifica,
  nuoviGol,
  salvaStoricoGol,
} from "../lib/avvisi";
import { giocaSquadra } from "../lib/partite";
import { formazioniSosFanta } from "../lib/sosfanta";

export function AvvisiGol({
  fixtures,
  onOpen,
  onlyTeam,
  favoriteId,
  teamAlerts = AVVISI_PREDEFINITI,
  league,
}) {
  let statoSquadra = useRef(new Map()),
    formazioniAvvisate = useRef(new Set()),
    rifPartite = useRef(fixtures);
  rifPartite.current = fixtures;
  let accodaAvvisi = (e) => {
    if (e.length) {
      setCoda((t) => [...t, ...e]);
      for (let t of e) {
        (document.hidden || !document.hasFocus()) && mostraNotifica(t);
        try {
          navigator.vibrate?.([200, 100, 200]);
        } catch {}
      }
    }
  };
  useEffect(() => {
    favoriteId !== undefined && (statoSquadra.current = new Map());
  }, [favoriteId]),
    useEffect(() => {
      if (!favoriteId || !teamAlerts.lineups) return;
      let e = async () => {
        let e = Date.now(),
          t = rifPartite.current.find(
            (t) =>
              giocaSquadra(t, favoriteId) &&
              t.competitions?.[0]?.status?.type?.state === "pre" &&
              new Date(t.date).getTime() - e < 90 * 6e4,
          );
        if (!(!t || formazioniAvvisate.current.has(t.id)))
          try {
            let e = await fetch(
              "https://site.api.espn.com/apis/site/v2/sports/soccer/" + t.__league + "/summary?event=" + t.id,
              {
                cache: "no-store",
              },
            );
            if (!e.ok) return;
            let n = await e.json();
            if (
              !(
                ((n.rosters || []).length === 2 &&
                  (n.rosters || []).every(
                    (e) => (e.roster || []).filter((e) => e.starter === true).length >= 11,
                  )) ||
                (
                  await formazioniSosFanta(
                    t.competitions?.[0]?.competitors?.find((e) => e.homeAway === "home")?.team?.displayName ||
                      "",
                    t.competitions?.[0]?.competitors?.find((e) => e.homeAway === "away")?.team?.displayName ||
                      "",
                  ).catch(() => [])
                ).length === 2
              ) ||
              formazioniAvvisate.current.has(t.id)
            )
              return;
            formazioniAvvisate.current.add(t.id);
            let { match: r } = infoPartita(t);
            accodaAvvisi([
              {
                id: t.id + ":lineups",
                fixtureId: t.id,
                label: "FORMAZIONI",
                team: "Formazioni ufficiali",
                match: r,
                score: "",
                scorer: "Apri la partita per vedere titolari e panchina",
                minute: new Intl.DateTimeFormat("it-IT", {
                  timeZone: "Europe/Rome",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(t.date)),
                league: undefined,
              },
            ]);
          } catch {}
      };
      e();
      let t = setInterval(e, 6e4);
      return () => clearInterval(t);
    }, [favoriteId, teamAlerts.lineups]);
  let [permessoNotifiche, setPermessoNotifiche] = useState("default");
  useEffect(() => {
    setPermessoNotifiche("Notification" in window ? Notification.permission : "unsupported");
    let e = (e) => {
      e.data?.type === "open-fixture" && e.data.fixtureId && onOpen(e.data.fixtureId);
    };
    return (
      navigator.serviceWorker?.addEventListener("message", e),
      () => navigator.serviceWorker?.removeEventListener("message", e)
    );
  }, []);
  async function chiediNotifiche() {
    if (!("Notification" in window)) return;
    let e = await Notification.requestPermission();
    setPermessoNotifiche(e),
      e === "granted" &&
        mostraNotifica({
          id: "test-notifica:" + Date.now(),
          fixtureId: "",
          team: "",
          match: "Notifiche attive",
          score: "",
          scorer: "Riceverai un avviso a ogni gol, anche con la finestra in secondo piano.",
          minute: "",
          test: true,
        });
  }
  let storicoGol = useRef(leggiStoricoGol()),
    [coda, setCoda] = useState([]),
    [avvisoCorrente, setAvvisoCorrente] = useState(null),
    [audioAttivo, setAudioAttivo] = useState(false),
    [audioInCaricamento, setAudioInCaricamento] = useState(false),
    [erroreAudio, setErroreAudio] = useState(""),
    contestoAudio = useRef(null),
    bufferBoato = useRef(null),
    audioSbloccato = useRef(false),
    sorgenteAudio = useRef(null),
    avvisiSuonati = useRef(new Set()),
    rifCampionato = useRef(league);
  rifCampionato.current = league;
  let nelCampionato = (e) => {
      let t = rifCampionato.current;
      if (!t || t === "all") return true;
      let n = rifPartite.current.find((t) => t.id === e.fixtureId);
      return n?.__league === t || (!!rifPreferita.current && giocaSquadra(n, rifPreferita.current));
    },
    rifSoloSquadra = useRef(onlyTeam);
  rifSoloSquadra.current = onlyTeam;
  let rifAvvisi = useRef(teamAlerts);
  rifAvvisi.current = teamAlerts;
  let rifPreferita = useRef(favoriteId);
  (rifPreferita.current = favoriteId),
    useEffect(() => {
      let t = nuoviGol(fixtures, storicoGol.current)
        .filter(
          (t) =>
            !rifSoloSquadra.current ||
            giocaSquadra(
              fixtures.find((e) => e.id === t.fixtureId),
              rifSoloSquadra.current,
            ),
        )
        .filter(nelCampionato);
      salvaStoricoGol(storicoGol.current),
        accodaAvvisi([
          ...t,
          ...avvisiSquadra(fixtures, rifPreferita.current, statoSquadra.current, rifAvvisi.current),
        ]);
    }, [fixtures]),
    useEffect(() => {
      !avvisoCorrente && coda.length && (setAvvisoCorrente(coda[0]), setCoda((e) => e.slice(1)));
    }, [avvisoCorrente, coda]),
    useEffect(() => {
      if (!avvisoCorrente) return;
      let e = avvisoCorrente.id;
      avvisiSuonati.current.has(e) ||
        (avvisiSuonati.current.add(e), !avvisoCorrente.label && audioGolAttivo() && avviaBoato());
      let t = setTimeout(() => setAvvisoCorrente(null), 6500);
      return () => clearTimeout(t);
    }, [avvisoCorrente]),
    useEffect(
      () => () => {
        sorgenteAudio.current?.stop(), contestoAudio.current?.close();
      },
      [],
    );
  let [audioPronto, setAudioPronto] = useState(false),
    boatoInAttesa = useRef(false),
    [toccaPerSentire, setToccaPerSentire] = useState(false);
  function suonaBoato() {
    if (!contestoAudio.current || !bufferBoato.current) return;
    try {
      sorgenteAudio.current?.stop();
    } catch {}
    let e = contestoAudio.current.createBufferSource();
    (e.buffer = bufferBoato.current),
      e.connect(contestoAudio.current.destination),
      e.start(),
      (sorgenteAudio.current = e),
      setToccaPerSentire(false);
  }
  async function avviaBoato() {
    try {
      if (
        ((!contestoAudio.current || contestoAudio.current.state === "closed") &&
          (contestoAudio.current = new AudioContext()),
        !bufferBoato.current)
      ) {
        let e = await fetch(risorsa("audio/gol-stadio.mp3"));
        bufferBoato.current = await contestoAudio.current.decodeAudioData(await e.arrayBuffer());
      }
      contestoAudio.current.state !== "running" &&
        (await Promise.race([contestoAudio.current.resume(), new Promise((e) => setTimeout(e, 400))])),
        contestoAudio.current.state === "running"
          ? ((audioSbloccato.current = true), setAudioAttivo(true), suonaBoato())
          : ((boatoInAttesa.current = true), setToccaPerSentire(true));
    } catch {
      (boatoInAttesa.current = true), setToccaPerSentire(true);
    }
  }
  let rifMenu = useRef(null),
    chiudiMenu = () => {
      rifMenu.current && (rifMenu.current.open = false);
    };
  useEffect(() => {
    let e = (e) => {
      rifMenu.current?.open && !rifMenu.current.contains(e.target) && (rifMenu.current.open = false);
    };
    return document.addEventListener("pointerdown", e), () => document.removeEventListener("pointerdown", e);
  }, []),
    useEffect(() => {
      if (!audioGolAttivo()) return;
      setAudioPronto(true);
      let e = () => {
        audioGolAttivo() &&
          (!audioSbloccato.current || contestoAudio.current?.state !== "running" || boatoInAttesa.current) &&
          attivaAudio();
      };
      return (
        window.addEventListener("pointerdown", e),
        window.addEventListener("keydown", e),
        () => {
          window.removeEventListener("pointerdown", e), window.removeEventListener("keydown", e);
        }
      );
    }, []);
  async function attivaAudio() {
    setAudioInCaricamento(true), setErroreAudio("");
    try {
      if (
        ((!contestoAudio.current || contestoAudio.current.state === "closed") &&
          (contestoAudio.current = new AudioContext()),
        await contestoAudio.current.resume(),
        !bufferBoato.current)
      ) {
        let e = await fetch(risorsa("audio/gol-stadio.mp3"));
        if (!e.ok) throw Error("audio");
        bufferBoato.current = await contestoAudio.current.decodeAudioData(await e.arrayBuffer());
      }
      (audioSbloccato.current = contestoAudio.current.state === "running"),
        setAudioAttivo(audioSbloccato.current);
      try {
        localStorage.setItem("cl-audio-gol", "1");
      } catch {}
      return (
        boatoInAttesa.current && audioSbloccato.current && ((boatoInAttesa.current = false), suonaBoato()),
        true
      );
    } catch {
      return setErroreAudio("Audio non disponibile. Riprova ad attivarlo."), false;
    } finally {
      setAudioInCaricamento(false);
    }
  }
  async function cambiaAudio() {
    if (audioSbloccato.current) {
      (audioSbloccato.current = false), setAudioAttivo(false);
      try {
        localStorage.setItem("cl-audio-gol", "0");
      } catch {}
      setAudioPronto(false), (boatoInAttesa.current = false);
      try {
        sorgenteAudio.current?.stop();
      } catch {}
    } else await attivaAudio();
  }
  async function provaAvviso() {
    if (!(await attivaAudio())) return;
    let e = {
      id: "test:" + Date.now(),
      fixtureId: "",
      team: "Prova avviso gol",
      match: "Boato da stadio",
      score: "",
      scorer: "Questo è un test audio di 3 secondi.",
      minute: "PROVA",
      test: true,
    };
    setCoda((t) => [...t, e]), mostraNotifica(e);
  }
  return (
    <>
      <details ref={rifMenu} className="settings-menu" open={erroreAudio ? true : undefined}>
        <summary
          title="Impostazioni avvisi"
          className={audioAttivo || audioPronto ? "audio-on" : "audio-off"}
        >
          {audioAttivo ? "🔊 Audio gol attivo" : audioPronto ? "🔊 Audio gol pronto" : "🔇 Audio gol spento"}
          {onlyTeam ? " · solo mia squadra" : ""}
          {" ▾"}
        </summary>
        <div className="goal-controls">
          <button
            className={"goal-sound " + (audioAttivo ? "enabled" : "")}
            disabled={audioInCaricamento}
            onClick={async () => {
              await cambiaAudio(), chiudiMenu();
            }}
            aria-pressed={audioAttivo}
          >
            {audioInCaricamento
              ? "Caricamento audio…"
              : audioAttivo
                ? "Audio gol attivo"
                : "Attiva audio gol"}
          </button>
          <button
            className="goal-test"
            disabled={audioInCaricamento}
            onClick={() => {
              chiudiMenu(), provaAvviso();
            }}
          >
            Prova avviso gol
          </button>
          {permessoNotifiche === "default" && (
            <button className="goal-notify" onClick={chiediNotifiche}>
              Attiva notifiche
            </button>
          )}
          {permessoNotifiche === "denied" && (
            <span className="goal-audio-error" role="status">
              Notifiche bloccate: riattivale dal lucchetto accanto all’indirizzo.
            </span>
          )}
          {erroreAudio && (
            <span className="goal-audio-error" role="status">
              {erroreAudio}
            </span>
          )}
        </div>
      </details>
      {avvisoCorrente && (
        <section
          key={avvisoCorrente.id}
          className={
            "goal-toast " + (avvisoCorrente.test ? "is-test " : "") + (avvisoCorrente.label ? "is-info" : "")
          }
          role="status"
          aria-live="polite"
          aria-label={avvisoCorrente.test ? "Prova avviso gol" : "Nuovo gol"}
        >
          <button
            className="goal-dismiss"
            onClick={() => setAvvisoCorrente(null)}
            aria-label="Chiudi avviso gol"
          >
            ×
          </button>
          <div className="goal-ball" aria-hidden="true">
            ⚽
          </div>
          <div className="goal-toast-content">
            <span className="goal-toast-label">
              {avvisoCorrente.label || (avvisoCorrente.test ? "PROVA AVVISO GOL" : "GOL!")}
              {" · "}
              {avvisoCorrente.minute}
              {avvisoCorrente.league ? " · " + avvisoCorrente.league : ""}
            </span>
            <h2>{avvisoCorrente.team}</h2>
            <p className="goal-result">
              {avvisoCorrente.match}
              {avvisoCorrente.score && <strong>{avvisoCorrente.score}</strong>}
            </p>
            <p>{avvisoCorrente.scorer}</p>
            {toccaPerSentire && !avvisoCorrente.label && (
              <p className="goal-tap">🔊 Tocca qui per sentire il boato</p>
            )}
            {!avvisoCorrente.test && (
              <button
                className="goal-open"
                onClick={() => {
                  onOpen(avvisoCorrente.fixtureId), setAvvisoCorrente(null);
                }}
              >
                Apri partita
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
