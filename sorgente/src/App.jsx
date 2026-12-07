import { useEffect, useRef, useState } from "react";
import { AvvisiGol } from "./components/AvvisiGol";
import { AvvisoGiraTelefono } from "./components/AvvisoGiraTelefono";
import { Bandiera } from "./components/Bandiera";
import { BarraSquadra } from "./components/BarraSquadra";
import { Classifiche } from "./components/Classifiche";
import { Cronaca } from "./components/Cronaca";
import { Eventi } from "./components/Eventi";
import { Formazioni } from "./components/Formazioni";
import { Home } from "./components/Home";
import { Marcatori } from "./components/Marcatori";
import { Stemma } from "./components/Stemma";
import { risorsa } from "./config";
import {
  AVVISI_PREDEFINITI,
  leggiAvvisi,
  leggiSoloMia,
  leggiSquadraPreferita,
  salvaAvvisi,
  salvaSoloMia,
  salvaSquadraPreferita,
} from "./lib/avvisi";
import { CAMPIONATI, nomeCampionato, unisciPartite } from "./lib/campionati";
import { formattaData, giornoISO, inizioSettimana, oggi, ora, spostaGiorni } from "./lib/date";
import { caricaDatiEspn } from "./lib/espn";
import { eventiPartita } from "./lib/eventi";
import { nomeSquadra, stessaSquadra } from "./lib/nomi";
import {
  FILTRI_STATO,
  casaTrasferta,
  classeStato,
  competizione,
  giocaSquadra,
  messaggioNessunaPartita,
  partitaDaSeguire,
  passaFiltro,
  statoPartita,
  testoStato,
  valorePunteggio,
} from "./lib/partite";
import { formazioniSosFanta } from "./lib/sosfanta";

export const etichettaConteggio = (e, t) => (t > 0 ? e + " · " + t + " live" : String(e));

export const etichettaPartite = (e, t) =>
  (e === 1 ? "1 partita" : e + " partite") + (t > 0 ? " · " + t + " in corso" : "");

export function App() {
  let [settimana, setSettimana] = useState(inizioSettimana),
    [partite, setPartite] = useState([]),
    [caricamento, setCaricamento] = useState(true),
    [errore, setErrore] = useState(""),
    [richiesteFallite, setRichiesteFallite] = useState(0),
    [ricevutoAlle, setRicevutoAlle] = useState(""),
    [ultimoAggiornamento, setUltimoAggiornamento] = useState(0),
    [secondiDaAggiornamento, setSecondiDaAggiornamento] = useState(0),
    [filtroStato, setFiltroStato] = useState("all"),
    [giornoScelto, setGiornoScelto] = useState("all"),
    [partitaScelta, setPartitaScelta] = useState(""),
    [dettaglio, setDettaglio] = useState(null),
    [erroreDettaglio, setErroreDettaglio] = useState(""),
    [sincronizzazione, setSincronizzazione] = useState(false),
    [schedaDettaglio, setSchedaDettaglio] = useState("Cronaca"),
    [filtroEventi, setFiltroEventi] = useState("all"),
    rifDettaglio = useRef(null),
    [scorrimento, setScorrimento] = useState(null),
    [pannello, setPannello] = useState("matches"),
    [resetClassifiche, setResetClassifiche] = useState(0),
    rifElenco = useRef(null),
    rifIntestazioniCampionato = useRef({}),
    [squadraPreferita, setSquadraPreferita] = useState(null),
    [soloMia, setSoloMia] = useState(false),
    [avvisi, setAvvisi] = useState(AVVISI_PREDEFINITI),
    cambiaAvvisi = (e) => {
      setAvvisi(e), salvaAvvisi(e);
    };
  useEffect(() => {
    setSquadraPreferita(leggiSquadraPreferita()), setSoloMia(leggiSoloMia()), setAvvisi(leggiAvvisi());
  }, []);
  let cambiaSquadraPreferita = (e) => {
      setSquadraPreferita(e), salvaSquadraPreferita(e), e || (setSoloMia(false), salvaSoloMia(false));
    },
    cambiaSoloMia = (e) => {
      setSoloMia(e), salvaSoloMia(e);
    },
    [formazioniEsterne, setFormazioniEsterne] = useState(null),
    ultimaRichiestaFormazioni = useRef(0),
    [vista, setVista] = useState("home"),
    rifVista = useRef(vista);
  rifVista.current = vista;
  let [partiteOggi, setPartiteOggi] = useState([]),
    rifPartiteOggi = useRef([]);
  rifPartiteOggi.current = partiteOggi;
  let rifPartite = useRef([]),
    ultimoGiroCompleto = useRef(0),
    ultimoDettaglio = useRef(0),
    partitaDaAprire = useRef(null),
    [campionato, setCampionato] = useState("ita.1"),
    [avvisoParziale, setAvvisoParziale] = useState(""),
    campionatoDiPartita = useRef(new Map()),
    generazione = useRef(0),
    generazioneDettaglio = useRef(0),
    liveInCorso = useRef(false),
    settimanaInCorso = useRef(false),
    dettagliInCorso = useRef(new Set()),
    giorniSettimana = Array.from(
      {
        length: 7,
      },
      (t, n) => spostaGiorni(settimana, n),
    );
  async function caricaGiorno(e, t) {
    let n = await caricaDatiEspn("/api/calcio?league=" + e + "&date=" + t.replaceAll("-", ""));
    return (
      n.events.forEach((t) => campionatoDiPartita.current.set(t.id, e)),
      {
        league: e,
        day: t,
        events: n.events,
        retrievedAt: n.retrievedAt,
      }
    );
  }
  async function caricaSettimana() {
    if (settimanaInCorso.current) return;
    settimanaInCorso.current = true;
    let e = Date.now(),
      t = ++generazione.current;
    setCaricamento(true);
    try {
      let n = await Promise.allSettled(
        CAMPIONATI.flatMap((e) => giorniSettimana.map((t) => caricaGiorno(e.id, t))),
      );
      if (t !== generazione.current) return;
      let i = n.filter((e) => e.status === "fulfilled").map((e) => e.value);
      if (!i.length) throw Error("La fonte non risponde. Riprova tra poco.");
      setPartite((t) => unisciPartite(t, i, e)),
        setRichiesteFallite(n.length - i.length),
        setErrore(""),
        setRicevutoAlle(new Date(Math.min(...i.map((e) => new Date(e.retrievedAt).getTime()))).toISOString()),
        setUltimoAggiornamento(Date.now());
    } catch (e) {
      t === generazione.current && setErrore(e instanceof Error ? e.message : "Collegamento non disponibile");
    } finally {
      (settimanaInCorso.current = false), t === generazione.current && setCaricamento(false);
    }
  }
  async function aggiornaLive() {
    let t = oggi();
    if (liveInCorso.current) return;
    let n = t >= settimana && t <= spostaGiorni(settimana, 6),
      i = Date.now(),
      a = generazione.current,
      o = rifPartiteOggi.current.filter((e) => (e.__feedDay || "") === t),
      s = !o.length || i - ultimoGiroCompleto.current >= 6e4,
      c = new Set(o.filter((e) => partitaDaSeguire(e, i)).map((e) => e.__league)),
      l = CAMPIONATI.filter((e) => s || c.has(e.id));
    if (!l.length) {
      setUltimoAggiornamento(Date.now());
      return;
    }
    s && (ultimoGiroCompleto.current = i), (liveInCorso.current = true);
    try {
      let e = await Promise.allSettled(l.map((e) => caricaGiorno(e.id, t))),
        o = e.filter((e) => e.status === "fulfilled").map((e) => e.value);
      if (
        (o.length &&
          setPartiteOggi((e) =>
            unisciPartite(
              e.filter((e) => (e.__feedDay || "") === t),
              o,
              i,
            ),
          ),
        a !== generazione.current || !n)
      ) {
        setAvvisoParziale("");
        return;
      }
      o.length &&
        (setPartite((e) => unisciPartite(e, o, i)),
        setRicevutoAlle(new Date(Math.min(...o.map((e) => new Date(e.retrievedAt).getTime()))).toISOString()),
        setUltimoAggiornamento(Date.now()));
      let s = l.filter((t, n) => e[n].status === "rejected");
      setAvvisoParziale(
        s.length
          ? "Aggiornamento non disponibile: " +
              s.map((e) => e.name).join(", ") +
              ". I dati precedenti restano visibili."
          : "",
      );
    } catch {
      setAvvisoParziale("Aggiornamento delle partite non disponibile.");
    } finally {
      liveInCorso.current = false;
    }
  }
  async function caricaDettaglio(e) {
    if (!e) {
      setDettaglio(null), setSincronizzazione(false);
      return;
    }
    if (dettagliInCorso.current.has(e)) return;
    let t = campionatoDiPartita.current.get(e);
    if (!t) return;
    dettagliInCorso.current.add(e);
    let n = ++generazioneDettaglio.current;
    setSincronizzazione(true);
    try {
      let r = await caricaDatiEspn("/api/calcio?league=" + t + "&event=" + e);
      n === generazioneDettaglio.current && (setDettaglio(r), setErroreDettaglio(""));
    } catch (e) {
      n === generazioneDettaglio.current &&
        setErroreDettaglio(e instanceof Error ? e.message : "Dettaglio non disponibile");
    } finally {
      dettagliInCorso.current.delete(e), n === generazioneDettaglio.current && setSincronizzazione(false);
    }
  }
  function apriCampionatoDaHome(n) {
    setVista("full"), settimana !== inizioSettimana() && setSettimana(inizioSettimana()), scegliCampionato(n);
  }
  function scegliCampionato(e) {
    setPannello("matches"),
      setResetClassifiche((e) => e + 1),
      rifElenco.current?.scrollTo({
        top: 0,
      }),
      setCampionato(e),
      setGiornoScelto("all"),
      setFiltroStato("all");
  }
  function scegliGiorno(e) {
    setPannello("matches"), setGiornoScelto(e);
  }
  function cambiaSettimana(e) {
    setPannello("matches"), setSettimana(e);
  }
  function apriPartita(e) {
    setPannello("matches");
    let r = campionatoDiPartita.current.get(e);
    if (
      (campionato !== "all" && r && setCampionato(r),
      setGiornoScelto("all"),
      setFiltroStato("all"),
      !partite.some((t) => t.id === e))
    ) {
      (partitaDaAprire.current = e), setSettimana(inizioSettimana());
      return;
    }
    setPartitaScelta(e);
  }
  useEffect(() => {
    setPartite([]),
      setAvvisoParziale(""),
      setGiornoScelto("all"),
      setPartitaScelta(""),
      setDettaglio(null),
      caricaSettimana(),
      aggiornaLive();
    let e = setInterval(caricaSettimana, 18e4),
      t = setInterval(aggiornaLive, 5e3);
    return () => {
      clearInterval(e), clearInterval(t), (settimanaInCorso.current = false), generazione.current++;
    };
  }, [settimana]),
    useEffect(() => {
      rifDettaglio.current?.scrollTo({
        top: 0,
      }),
        setScorrimento(null),
        setDettaglio(null),
        setErroreDettaglio(""),
        setFiltroEventi("all"),
        caricaDettaglio(partitaScelta),
        (ultimoDettaglio.current = Date.now());
      let e = setInterval(() => {
        let e =
            rifPartite.current.find((e) => e.id === partitaScelta) ||
            rifPartiteOggi.current.find((e) => e.id === partitaScelta),
          t = Date.now() - ultimoDettaglio.current,
          n = statoPartita(e) === "pre" && new Date(e?.date).getTime() - Date.now() < 90 * 6e4;
        rifVista.current === "full" &&
          (partitaDaSeguire(e) || (n && t >= 15e3) || t >= 6e4) &&
          ((ultimoDettaglio.current = Date.now()), caricaDettaglio(partitaScelta));
      }, 5e3);
      return () => {
        clearInterval(e), generazioneDettaglio.current++;
      };
    }, [partitaScelta]),
    useEffect(() => {
      let e = setInterval(
        () =>
          setSecondiDaAggiornamento(
            ultimoAggiornamento ? Math.floor((Date.now() - ultimoAggiornamento) / 1e3) : 0,
          ),
        1e3,
      );
      return () => clearInterval(e);
    }, [ultimoAggiornamento]),
    (rifPartite.current = partite);
  let partiteCampionato = partite.filter((e) => campionato === "all" || e.__league === campionato),
    partiteInCorso = [
      ...partiteOggi,
      ...partite.filter((e) => !partiteOggi.some((t) => t.id === e.id)),
    ].filter((e) => statoPartita(e) === "in");
  partiteCampionato.filter((e) => statoPartita(e) === "in").length;
  let giorniConPartite = giorniSettimana.filter((e) =>
      partiteCampionato.some((t) => giornoISO(new Date(t.date)) === e),
    ),
    partiteGiorno = partiteCampionato.filter(
      (e) => giornoScelto === "all" || giornoISO(new Date(e.date)) === giornoScelto,
    ),
    partiteFiltrate = partiteGiorno.filter((e) => passaFiltro(e, filtroStato)),
    ordineStato = (e) => {
      let t = statoPartita(e);
      return t === "in" ? 0 : t === "pre" ? 1 : 2;
    },
    ordineCampionato = (e) => CAMPIONATI.findIndex((t) => t.id === e.__league),
    orario = (e) => new Date(e.date).getTime(),
    elencoPartite = partiteFiltrate
      .slice()
      .sort(
        (e, t) =>
          ordineStato(e) - ordineStato(t) ||
          (campionato === "all" ? ordineCampionato(e) - ordineCampionato(t) : 0) ||
          (ordineStato(e) === 2 ? orario(t) - orario(e) : orario(e) - orario(t)),
      );
  useEffect(() => {
    rifElenco.current?.scrollTo({
      top: 0,
    });
  }, [campionato, pannello, giornoScelto, filtroStato]),
    useEffect(() => {
      let e = partitaDaAprire.current;
      if (e && elencoPartite.some((t) => t.id === e)) {
        (partitaDaAprire.current = null), setPartitaScelta(e);
        return;
      }
      setPartitaScelta((e) => (elencoPartite.some((t) => t.id === e) ? e : ""));
    }, [partite, campionato, giornoScelto, filtroStato, squadraPreferita?.id]);
  let partita = partite.find((e) => e.id === partitaScelta),
    datiDettaglio = dettaglio?.header?.id === partitaScelta ? dettaglio : null,
    partitaCompleta = datiDettaglio
      ? {
          ...partita,
          ...datiDettaglio.header,
        }
      : partita,
    [casa, trasferta] = casaTrasferta(partitaCompleta),
    rose = datiDettaglio?.rosters || [],
    haTitolari = (e) => {
      let t = competizione(partitaCompleta)?.competitors?.find((t) => t.homeAway === e);
      return (
        rose.find((n) => n.homeAway === e || String(n.team?.id) === String(t?.team?.id))?.roster || []
      ).some((e) => e.starter === true);
    },
    cercaFormazioniEsterne =
      !!datiDettaglio &&
      !!partita &&
      statoPartita(partitaCompleta) !== "post" &&
      new Date(partita.date).getTime() - Date.now() < 90 * 6e4 &&
      (!haTitolari("home") || !haTitolari("away"));
  useEffect(() => {
    if (!cercaFormazioniEsterne || !partita) return;
    let e = Date.now();
    if (
      formazioniEsterne?.id === partitaScelta &&
      (formazioniEsterne.final || e - ultimaRichiestaFormazioni.current < 3e4)
    )
      return;
    ultimaRichiestaFormazioni.current = e;
    let [t, n] = casaTrasferta(partita),
      r = partitaScelta;
    formazioniSosFanta(
      t?.team?.displayName || nomeSquadra(t?.team),
      n?.team?.displayName || nomeSquadra(n?.team),
    )
      .then((e) => {
        e.length &&
          setFormazioniEsterne({
            id: r,
            teams: e,
            final: e.length === 2,
            note: "",
          });
      })
      .catch(() => {});
  }, [cercaFormazioniEsterne, partitaScelta, datiDettaglio?.retrievedAt]);
  let roseComplete =
    !formazioniEsterne || formazioniEsterne.id !== partitaScelta || !formazioniEsterne.teams.length
      ? rose
      : ["home", "away"]
          .map((e) => {
            let t = competizione(partitaCompleta)?.competitors?.find((t) => t.homeAway === e),
              n = rose.find((n) => n.homeAway === e || String(n.team?.id) === String(t?.team?.id));
            if ((n?.roster || []).some((e) => e.starter === true)) return n;
            let r = formazioniEsterne.teams.find(
              (e) =>
                stessaSquadra(e.name, t?.team?.displayName || "") ||
                stessaSquadra(e.name, nomeSquadra(t?.team)),
            );
            return r
              ? {
                  ...r,
                  homeAway: e,
                  team: t?.team,
                }
              : n;
          })
          .filter(Boolean);
  function apriScheda(e, t) {
    setSchedaDettaglio(e),
      t !== undefined && setFiltroEventi(t),
      setScorrimento((n) => ({
        target: e === "Eventi" && (t === "yellow" || t === "red") ? ".team-cards-section" : ".detail-content",
        version: (n?.version || 0) + 1,
      }));
  }
  useEffect(() => {
    if (!scorrimento || !datiDettaglio) return;
    let e = rifDettaglio.current,
      t = e?.querySelector(scorrimento.target);
    if (!e || !t) return;
    let n =
      (e.querySelector(".detail-top")?.clientHeight || 0) +
      (e.querySelector(".detail-tabs")?.clientHeight || 0);
    e.scrollTo({
      top: e.scrollTop + t.getBoundingClientRect().top - e.getBoundingClientRect().top - n - 8,
    });
  }, [scorrimento, datiDettaglio?.header?.id]);
  let eventiNormalizzati = eventiPartita(
      datiDettaglio?.events || [],
      datiDettaglio?.commentary || [],
      competizione(partitaCompleta)?.competitors || [],
    ),
    ultimaAzione = [...(datiDettaglio?.commentary || [])]
      .reverse()
      .find((e) => e.play?.wallclock && !Number.isNaN(Date.parse(e.play.wallclock))),
    aggiornaTutto = () => {
      caricaSettimana(), partitaScelta && caricaDettaglio(partitaScelta);
    };
  return (
    <main className={vista === "home" ? "is-home" : ""}>
      <header>
        <div
          className="brand"
          role="button"
          tabIndex={0}
          title="Torna alla home"
          onClick={() => setVista("home")}
          onKeyDown={(e) => {
            e.key === "Enter" && setVista("home");
          }}
        >
          <div className="pitch-icon">▥</div>
          <div>
            <h1>
              CRONA<span>GOL</span>
            </h1>
            <p>Campionati e coppe europee in diretta</p>
          </div>
        </div>
        <div className="header-right">
          <AvvisiGol
            league={campionato}
            fixtures={partiteOggi}
            favoriteId={squadraPreferita?.id}
            teamAlerts={avvisi}
            onlyTeam={soloMia ? squadraPreferita?.id : undefined}
            onOpen={(e) => {
              setVista("full"), apriPartita(e), setSchedaDettaglio("Cronaca");
            }}
          />
          <span
            className={
              "connection " + (errore || avvisoParziale || secondiDaAggiornamento > 20 ? "warn" : "")
            }
          >
            <i />
            {errore
              ? "Collegamento interrotto"
              : avvisoParziale
                ? "Collegamento parziale"
                : secondiDaAggiornamento > 20
                  ? "Dati da aggiornare"
                  : ricevutoAlle
                    ? "Fonte collegata"
                    : "Collegamento…"}
          </span>
          <button className="refresh" onClick={aggiornaTutto} disabled={caricamento}>
            {"↻ "}
            <span>{caricamento ? "Aggiornamento…" : "Aggiorna"}</span>
          </button>
        </div>
      </header>
      <AvvisoGiraTelefono />
      {vista === "home" ? (
        <Home
          dayEvents={partiteOggi}
          weekEvents={partite}
          onOpenMatch={(e) => {
            setVista("full"), apriPartita(e), setSchedaDettaglio("Cronaca");
          }}
          onOpenLeague={apriCampionatoDaHome}
          onOpenToday={() => {
            apriCampionatoDaHome("all"), setGiornoScelto(oggi());
          }}
          onOpenStandings={() => {
            apriCampionatoDaHome("ita.1"), setPannello("standings");
          }}
        />
      ) : (
        <>
          <nav className="back-bar" aria-label="Navigazione">
            <button onClick={() => setVista("home")}>← Home</button>
            <span>Calendario, risultati e classifiche</span>
          </nav>
          <nav className="league-selector" aria-label="Scegli campionato">
            <button
              aria-pressed={campionato === "all"}
              className={"league-all " + (campionato === "all" ? "active" : "")}
              onClick={() => scegliCampionato("all")}
            >
              <b>Tutte</b>
              <span className="country-label">
                {CAMPIONATI.length}
                {" competizioni"}
              </span>
              <small>{etichettaConteggio(partite.length, partiteInCorso.length)}</small>
            </button>
            {CAMPIONATI.map((e) => (
              <button
                key={e.id}
                aria-pressed={campionato === e.id}
                className={campionato === e.id ? "active" : ""}
                onClick={() => scegliCampionato(e.id)}
              >
                <Bandiera league={e.id} />
                <b>
                  <span className="ln-full">{e.name}</span>
                  <span className="ln-short">{e.name.replace(" League", "")}</span>
                </b>
                <span className="country-label">
                  <Bandiera league={e.id} />
                  {e.country}
                </span>
                <small>
                  {etichettaConteggio(
                    partite.filter((t) => t.__league === e.id).length,
                    partiteInCorso.filter((t) => t.__league === e.id).length,
                  )}
                </small>
              </button>
            ))}
          </nav>
          <BarraSquadra
            favorite={squadraPreferita}
            onFavorite={cambiaSquadraPreferita}
            only={soloMia}
            onOnly={cambiaSoloMia}
            alerts={avvisi}
            onAlerts={cambiaAvvisi}
            events={partite}
            selected={partitaScelta}
            onOpen={apriPartita}
          />
          {partiteInCorso.some((e) => campionato === "all" || e.__league === campionato) && (
            <section className="live-ribbon" aria-label="Partite in corso">
              <span className="live-ribbon-label">
                <i />
                {" IN CAMPO ORA"}
              </span>
              <div className="live-ribbon-list">
                {partiteInCorso
                  .filter((e) => campionato === "all" || e.__league === campionato)
                  .map((e) => {
                    let [t, n] = casaTrasferta(e);
                    return (
                      <button
                        key={e.id}
                        className={"live-ribbon-match " + (partitaScelta === e.id ? "selected" : "")}
                        onClick={() => apriPartita(e.id)}
                      >
                        <small className="ribbon-league">{nomeCampionato(e.__league)}</small>
                        <Stemma team={t?.team} />
                        <b>{nomeSquadra(t?.team)}</b>
                        <strong>
                          {valorePunteggio(t?.score) ?? "–"}
                          {" – "}
                          {valorePunteggio(n?.score) ?? "–"}
                        </strong>
                        <b>{nomeSquadra(n?.team)}</b>
                        <Stemma team={n?.team} />
                        <span>{testoStato(e)}</span>
                      </button>
                    );
                  })}
              </div>
            </section>
          )}
          <div className="toolbar">
            <div className="range">
              <button
                aria-label="Settimana precedente"
                onClick={() => cambiaSettimana(spostaGiorni(settimana, -7))}
              >
                ‹
              </button>
              <div>
                <b>
                  {formattaData(settimana + "T12:00Z", {
                    day: "numeric",
                    month: "short",
                  })}
                  {" — "}
                  {formattaData(giorniSettimana[6] + "T12:00Z", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </b>
                <label>
                  {"Dal "}
                  <input
                    type="date"
                    value={settimana}
                    onChange={(e) => e.target.value && cambiaSettimana(e.target.value)}
                  />
                </label>
              </div>
              <button
                aria-label="Settimana successiva"
                onClick={() => cambiaSettimana(spostaGiorni(settimana, 7))}
              >
                ›
              </button>
            </div>
            <button
              className="today"
              onClick={() => {
                cambiaSettimana(inizioSettimana()), setGiornoScelto(oggi()), setFiltroStato("all");
              }}
            >
              Oggi
            </button>
            <div className="auto">
              <span className="pulse" />
              Partite in corso: controllo ogni 5 s
            </div>
          </div>
          {caricamento && !partite.length ? null : giorniConPartite.length ? (
            <div
              className="days"
              style={{
                gridTemplateColumns: `repeat(${giorniConPartite.length + 1},minmax(0,1fr))`,
              }}
            >
              <button className={giornoScelto === "all" ? "chosen" : ""} onClick={() => scegliGiorno("all")}>
                <span>SETTIMANA</span>
                <strong>Tutte</strong>
                <small>
                  {partiteCampionato.length}
                  {" partite"}
                </small>
              </button>
              {giorniConPartite.map((e) => (
                <button
                  key={e}
                  className={(giornoScelto === e ? "chosen " : "") + (e === oggi() ? "is-today" : "")}
                  onClick={() => scegliGiorno(e)}
                >
                  <span>
                    {formattaData(e + "T12:00Z", {
                      weekday: "short",
                    })}
                    {e === oggi() ? " · OGGI" : ""}
                  </span>
                  <strong>
                    {formattaData(e + "T12:00Z", {
                      day: "numeric",
                    })}
                  </strong>
                  <small>
                    {etichettaPartite(
                      partiteCampionato.filter((t) => giornoISO(new Date(t.date)) === e).length,
                      0,
                    )}
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <div className="days days-empty">
              <p>
                {"Nessuna partita "}
                {campionato === "all" ? "" : "di " + nomeCampionato(campionato) + " "}in questa settimana.
              </p>
              <button onClick={() => cambiaSettimana(spostaGiorni(settimana, 7))}>
                Settimana successiva ›
              </button>
            </div>
          )}
          <div className="source-note">
            <span>Dati ESPN · Orari italiani (Europe/Rome)</span>
            <span>
              {ricevutoAlle
                ? "Dati ricevuti alle " +
                  ora(ricevutoAlle) +
                  ":" +
                  new Date(ricevutoAlle).getSeconds().toString().padStart(2, "0")
                : "In attesa della fonte"}
              {" · "}
              <a
                href={
                  "https://www.espn.com/soccer/scoreboard/_/league/" +
                  (campionato === "all" ? "all" : campionato)
                }
                target="_blank"
                rel="noreferrer"
              >
                Confronta su ESPN
              </a>
            </span>
          </div>
          {(errore || avvisoParziale || richiesteFallite > 0) && (
            <div className="alert" role="alert">
              {errore
                ? errore + " I dati precedenti, se presenti, restano visibili."
                : avvisoParziale ||
                  `Attenzione: ${richiesteFallite} richieste campionato/giorno non sono state caricate. Il calendario può essere incompleto.`}
              <button onClick={aggiornaTutto}>Riprova</button>
            </div>
          )}
          <section className={"workspace" + (partita ? "" : " no-detail")}>
            <div className="matches">
              <div className="section-head">
                <h3>
                  {campionato === "all"
                    ? pannello === "standings"
                      ? "Tutte le classifiche"
                      : "Tutte le competizioni"
                    : nomeCampionato(campionato)}
                </h3>
                <nav className="panel-switch" aria-label="Vista pannello sinistro">
                  <button aria-pressed={pannello === "matches"} onClick={() => setPannello("matches")}>
                    Partite
                  </button>
                  <button aria-pressed={pannello === "standings"} onClick={() => setPannello("standings")}>
                    Classifiche
                  </button>
                </nav>
              </div>
              {pannello === "matches" && (
                <>
                  <nav className="filters" aria-label="Filtra partite">
                    {FILTRI_STATO.map(([e, t]) => (
                      <button
                        key={e}
                        aria-pressed={filtroStato === e}
                        className={"f-" + e + " " + (filtroStato === e ? "active" : "")}
                        onClick={() => {
                          rifElenco.current?.scrollTo({
                            top: 0,
                          }),
                            setFiltroStato(e);
                        }}
                      >
                        {t}
                        <em>{partiteGiorno.filter((t) => passaFiltro(t, e)).length}</em>
                      </button>
                    ))}
                  </nav>
                  <div
                    className="match-list"
                    ref={rifElenco}
                    role="region"
                    aria-label="Elenco partite"
                    tabIndex={0}
                  >
                    {caricamento && !partite.length ? (
                      <div className="empty">
                        <div className="spinner" />
                        <h4>Collegamento al campo…</h4>
                        <p>Carico calendario e risultati dalla fonte.</p>
                      </div>
                    ) : elencoPartite.length ? (
                      elencoPartite.map((e, t) => {
                        let [n, r] = casaTrasferta(e),
                          i = statoPartita(e) === "in",
                          a = statoPartita(e) === "pre",
                          o = t === 0 || ordineStato(elencoPartite[t - 1]) !== ordineStato(e),
                          s = campionato === "all" && (o || elencoPartite[t - 1].__league !== e.__league),
                          c =
                            s ||
                            o ||
                            giornoISO(new Date(elencoPartite[t - 1].date)) !== giornoISO(new Date(e.date));
                        return (
                          <div key={e.id}>
                            {o && filtroStato === "all" && (
                              <div className={"state-heading sh-" + ordineStato(e)}>
                                {["In diretta", "Da giocare", "Terminate"][ordineStato(e)]}
                                <span>
                                  {elencoPartite.filter((t) => ordineStato(t) === ordineStato(e)).length}
                                </span>
                              </div>
                            )}
                            {s && (
                              <div
                                className="fixture-league-heading"
                                ref={
                                  elencoPartite.findIndex((t) => t.__league === e.__league) === t
                                    ? (t) => {
                                        rifIntestazioniCampionato.current[e.__league] = t;
                                      }
                                    : undefined
                                }
                              >
                                <h4>{nomeCampionato(e.__league)}</h4>
                                <span>
                                  {CAMPIONATI.find((t) => t.id === e.__league)?.country}
                                  {" · "}
                                  {
                                    elencoPartite.filter(
                                      (t) => t.__league === e.__league && ordineStato(t) === ordineStato(e),
                                    ).length
                                  }
                                  {" partite"}
                                </span>
                              </div>
                            )}
                            {c && (
                              <div className="day-title">
                                {formattaData(e.date, {
                                  weekday: "long",
                                  day: "numeric",
                                  month: "long",
                                })}
                              </div>
                            )}
                            <button
                              className={
                                "match-card " +
                                classeStato(e) +
                                " " +
                                (e.id === partitaScelta ? "selected " : "") +
                                (i ? "inplay " : "") +
                                (giocaSquadra(e, squadraPreferita?.id) ? "is-favorite" : "")
                              }
                              onClick={() => setPartitaScelta(e.id)}
                            >
                              <div className="match-meta">
                                <span className={i ? "live-pill" : "time-pill"}>
                                  {i && <i />}
                                  {i
                                    ? "IN DIRETTA · " + testoStato(e)
                                    : classeStato(e) === "st-next"
                                      ? "DA GIOCARE · " + ora(e.date)
                                      : classeStato(e) === "st-end"
                                        ? "TERMINATA"
                                        : testoStato(e).toUpperCase()}
                                </span>
                                <small>
                                  {nomeCampionato(e.__league)}
                                  {competizione(e)?.venue?.fullName
                                    ? " · " + competizione(e).venue.fullName
                                    : ""}
                                </small>
                              </div>
                              <div className="match-body">
                                <div className="teams">
                                  <div>
                                    <Stemma team={n?.team} />
                                    <b>{nomeSquadra(n?.team)}</b>
                                    <strong>{a ? "–" : (valorePunteggio(n?.score) ?? "–")}</strong>
                                  </div>
                                  <div>
                                    <Stemma team={r?.team} />
                                    <b>{nomeSquadra(r?.team)}</b>
                                    <strong>{a ? "–" : (valorePunteggio(r?.score) ?? "–")}</strong>
                                  </div>
                                </div>
                                <span className="open-label">
                                  {e.id === partitaScelta ? "Selezionata" : "Dettaglio"}
                                </span>
                              </div>
                              <Marcatori event={e} />
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <div className="empty">
                        <div className="empty-symbol">◉</div>
                        <h4>{errore ? "Dati non disponibili" : messaggioNessunaPartita(filtroStato)}</h4>
                        <p>
                          {errore
                            ? "Riprova per caricare il calendario reale."
                            : "Scegli un altro giorno o visualizza tutte le partite."}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
              <Classifiche
                league={campionato}
                visible={pannello === "standings"}
                resetKey={resetClassifiche}
              />
            </div>
            <aside
              ref={rifDettaglio}
              className="detail"
              onClickCapture={(e) => {
                e.target.closest("button") && setPannello("matches");
              }}
              role="region"
              aria-label="Dettaglio partita"
              tabIndex={0}
            >
              <div className="detail-top">
                {partita && (
                  <button
                    className="detail-close"
                    onClick={() => setPartitaScelta("")}
                    aria-label="Chiudi dettaglio"
                  >
                    ✕ Chiudi
                  </button>
                )}
                <span>DETTAGLIO PARTITA{partita ? " · " + nomeCampionato(partita.__league) : ""}</span>
                {sincronizzazione && <small>Sincronizzazione…</small>}
              </div>
              {partita ? (
                <>
                  <div className="score-panel">
                    <div className={"game-status " + (statoPartita(partitaCompleta) === "in" ? "green" : "")}>
                      {testoStato(partitaCompleta)}
                    </div>
                    <div className="scoreline">
                      <div>
                        <Stemma team={casa?.team} size />
                        <b>{nomeSquadra(casa?.team)}</b>
                        <small>CASA</small>
                      </div>
                      <strong>
                        {statoPartita(partitaCompleta) === "pre"
                          ? "–"
                          : (valorePunteggio(casa?.score) ?? "–")}{" "}
                        <span>:</span>{" "}
                        {statoPartita(partitaCompleta) === "pre"
                          ? "–"
                          : (valorePunteggio(trasferta?.score) ?? "–")}
                      </strong>
                      <div>
                        <Stemma team={trasferta?.team} size />
                        <b>{nomeSquadra(trasferta?.team)}</b>
                        <small>TRASFERTA</small>
                      </div>
                    </div>
                    <p>
                      {formattaData(partita.date, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                      {" · "}
                      {ora(partita.date)}
                      {datiDettaglio?.gameInfo?.venue?.fullName
                        ? " · " + datiDettaglio.gameInfo.venue.fullName
                        : ""}
                    </p>
                    <Marcatori event={partitaCompleta} fallback={datiDettaglio?.events || []} />
                    {datiDettaglio && (
                      <p className="feed-timing">
                        {"Dati ricevuti: "}
                        {formattaData(datiDettaglio.retrievedAt, {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                        {ultimaAzione && (
                          <>
                            <br />
                            {"Ultima azione della fonte: "}
                            {ultimaAzione.time?.displayValue || "–"}
                            {" · "}
                            {formattaData(ultimaAzione.play.wallclock, {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </>
                        )}
                      </p>
                    )}
                  </div>
                  <button
                    className={"lineups-access " + (schedaDettaglio === "Formazioni" ? "active" : "")}
                    onClick={() => apriScheda("Formazioni")}
                    aria-label="Mostra le formazioni iniziali delle due squadre"
                  >
                    <span>
                      <b>Formazioni iniziali</b>
                      <small>
                        {["home", "away"]
                          .map((e) => {
                            let t = competizione(partitaCompleta)?.competitors?.find((t) => t.homeAway === e),
                              n =
                                roseComplete
                                  .find((n) => n.homeAway === e || String(n.team?.id) === String(t?.team?.id))
                                  ?.roster?.filter((e) => e.starter === true).length || 0;
                            return (
                              nomeSquadra(t?.team) + ": " + (n ? n + "/11 titolari" : "in attesa della fonte")
                            );
                          })
                          .join(" · ")}
                      </small>
                    </span>
                    <strong>{schedaDettaglio === "Formazioni" ? "Aperte" : "Mostra"}</strong>
                  </button>
                  <nav className="detail-tabs">
                    {["Cronaca", "Eventi", "Formazioni", "Statistiche"].map((e) => (
                      <button
                        key={e}
                        className={schedaDettaglio === e ? "active" : ""}
                        onClick={() => apriScheda(e)}
                      >
                        {e}
                      </button>
                    ))}
                  </nav>
                  {erroreDettaglio ? (
                    <div className="alert">
                      {erroreDettaglio}{" "}
                      <button onClick={() => caricaDettaglio(partitaScelta)}>Riprova dettaglio</button>
                    </div>
                  ) : datiDettaglio ? (
                    <div className="detail-content">
                      <nav className="match-action-links" aria-label="Cambi e cartellini della partita">
                        {[
                          ["substitution", "Sostituzioni"],
                          ["yellow", "Gialli"],
                          ["red", "Rossi"],
                        ].map(([e, t]) => (
                          <button
                            key={e}
                            aria-label={"Mostra " + t.toLowerCase()}
                            onClick={() => apriScheda("Eventi", e)}
                          >
                            {(e === "yellow" || e === "red") && (
                              <span className={"card-icon " + e} aria-hidden="true" />
                            )}
                            <b>{eventiNormalizzati.filter((t) => t.kind === e).length}</b>
                            <span>{t}</span>
                          </button>
                        ))}
                      </nav>
                      {schedaDettaglio === "Formazioni" && (
                        <Formazioni
                          rosters={roseComplete}
                          competitors={competizione(partitaCompleta)?.competitors || []}
                        />
                      )}
                      {schedaDettaglio === "Cronaca" && (
                        <Cronaca
                          entries={datiDettaglio.commentary || []}
                          match={partitaScelta}
                          scheduled={statoPartita(partitaCompleta) === "pre"}
                          clock={
                            (statoPartita(partitaCompleta) === "in" &&
                              competizione(partitaCompleta)?.status?.displayClock) ||
                            ""
                          }
                        />
                      )}
                      {schedaDettaglio === "Eventi" && (
                        <Eventi
                          normalized={eventiNormalizzati}
                          filter={filtroEventi}
                          onFilter={setFiltroEventi}
                          competitors={competizione(partitaCompleta)?.competitors || []}
                          kickoff={statoPartita(partitaCompleta) === "pre" ? partita?.date : null}
                        />
                      )}
                      {schedaDettaglio === "Statistiche" &&
                        (() => {
                          let e = datiDettaglio.teams || [],
                            t = e.find((e) => e.team.id === casa?.team?.id),
                            n = e.find((e) => e.team.id === trasferta?.team?.id);
                          return statoPartita(partitaCompleta) === "pre" || !t?.statistics?.length ? (
                            <div className="empty">
                              <h4>Statistiche non disponibili</h4>
                              <p>I valori saranno mostrati quando trasmessi dalla fonte.</p>
                            </div>
                          ) : (
                            <div className="stats">
                              {[
                                ["possessionPct", "Possesso palla"],
                                ["totalShots", "Tiri totali"],
                                ["shotsOnTarget", "Tiri in porta"],
                                ["wonCorners", "Calci d’angolo"],
                                ["foulsCommitted", "Falli"],
                                ["yellowCards", "Cartellini gialli"],
                                ["redCards", "Cartellini rossi"],
                              ].map(([e, r]) => {
                                let i = t.statistics.find((t) => t.name === e)?.displayValue,
                                  a = n?.statistics?.find((t) => t.name === e)?.displayValue,
                                  o = parseFloat(i) || 0,
                                  s = parseFloat(a) || 0;
                                return (
                                  <div key={e} className="stat">
                                    <div>
                                      <b>
                                        {i ?? "–"}
                                        {e === "possessionPct" && i ? "%" : ""}
                                      </b>
                                      <span>{r}</span>
                                      <b>
                                        {a ?? "–"}
                                        {e === "possessionPct" && a ? "%" : ""}
                                      </b>
                                    </div>
                                    <div className="bar">
                                      <span
                                        style={{
                                          width: o + s ? `${(o / (o + s)) * 100}%` : "50%",
                                        }}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}
                    </div>
                  ) : (
                    <div className="empty">
                      <div className="spinner" />
                      <p>Caricamento dettaglio…</p>
                    </div>
                  )}
                  <div className="detail-source">
                    {datiDettaglio ? "Dettaglio ricevuto: " + ora(datiDettaglio.retrievedAt) : "Fonte: ESPN"}
                    {" · "}
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={"https://www.espn.com/soccer/match/_/gameId/" + partitaScelta}
                    >
                      Verifica partita
                    </a>
                  </div>
                </>
              ) : (
                <div className="empty">
                  <h4>
                    {caricamento && !partite.length
                      ? "Caricamento partite…"
                      : elencoPartite.length
                        ? "Scegli una partita"
                        : messaggioNessunaPartita(filtroStato)}
                  </h4>
                  <p>
                    {caricamento && !partite.length
                      ? "Attendo i dati della fonte."
                      : elencoPartite.length
                        ? "Tocca una partita dell’elenco per vedere cronaca, eventi, formazioni e statistiche."
                        : "Nessun incontro corrisponde al campionato, al giorno e al filtro selezionati."}
                  </p>
                </div>
              )}
            </aside>
          </section>
        </>
      )}
      <footer>
        <span>
          <b>CRONAGOL</b>
          {" · Dati ESPN"}
        </span>
        <span>
          Partite in corso controllate ogni 5 s. I tempi di pubblicazione degli eventi dipendono da ESPN.
        </span>
        <a className="audio-credit" href={risorsa("audio/crediti-gol.txt")} target="_blank" rel="noreferrer">
          Crediti audio
        </a>
        <span className="copyright">
          {"© "}
          {new Date().getFullYear()}
          {" ciuffa62 · Cronagol"}
        </span>
      </footer>
    </main>
  );
}

export default App;
