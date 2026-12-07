// Ricostruisce i sorgenti React di Cronagol dal bundle Vite già formattato (pretty.js).
// Uso: node ricostruisci.mjs <pretty.js> <cartella-uscita-src>
import fs from "node:fs";
import path from "node:path";
import { parse } from "@babel/parser";
import traverseMod from "@babel/traverse";
import generateMod from "@babel/generator";
import * as t from "@babel/types";

const traverse = traverseMod.default || traverseMod;
const generate = generateMod.default || generateMod;

const [, , PRETTY, OUT] = process.argv;
const lines = fs.readFileSync(PRETTY, "utf8").split(/\r?\n/);
const find = (re, from = 0) => {
  for (let i = from; i < lines.length; i++) if (re.test(lines[i])) return i;
  throw new Error("riga non trovata: " + re);
};
// Inizio del codice dell'app: la riga "u = { BASE_URL: ... }" dentro la grande dichiarazione var di React.
const start = find(/^\s+u = \{ BASE_URL:/);
const src = "var " + lines[start].trim() + "\n" + lines.slice(start + 1).join("\n");

const ast = parse(src, { sourceType: "module" });

// ---------------------------------------------------------------- nomi
// nome minificato -> [nome leggibile, file]
const TOP = {
  d: ["BASE", "config.js"], f: ["STATICO", "config.js"], p: ["risorsa", "config.js"], _: ["SOSFANTA_RELAY", "config.js"],
  m: ["PAROLE_IGNORATE", "lib/nomi.js"], h: ["paroleNome", "lib/nomi.js"], g: ["stessaSquadra", "lib/nomi.js"],
  w: ["nomeItaliano", "lib/nomi.js"], T: ["nomeSquadra", "lib/nomi.js"],
  v: ["urlSosFanta", "lib/sosfanta.js"], y: ["decodificaEntita", "lib/sosfanta.js"], b: ["testoPulito", "lib/sosfanta.js"],
  x: ["REPARTI", "lib/sosfanta.js"], ee: ["formazioneDaTesto", "lib/sosfanta.js"], S: ["estraiFormazioni", "lib/sosfanta.js"],
  C: ["formazioniSosFanta", "lib/sosfanta.js"],
  E: ["normalizzaEvento", "lib/eventi.js"], D: ["eventiPartita", "lib/eventi.js"], te: ["cartelliniPerSquadra", "lib/eventi.js"],
  ne: ["FRASI_CRONACA", "lib/cronaca.js"], re: ["ZONE_CAMPO", "lib/cronaca.js"], ie: ["traduciFrasi", "lib/cronaca.js"],
  ae: ["ripulisciSpazi", "lib/cronaca.js"], oe: ["restaInglese", "lib/cronaca.js"], se: ["traduciVoceCronaca", "lib/cronaca.js"],
  O: ["cronacaTradotta", "lib/cronaca.js"],
  k: ["FILTRI_STATO", "lib/partite.js"], ce: ["statoPartita", "lib/partite.js"], le: ["passaFiltro", "lib/partite.js"],
  ue: ["messaggioNessunaPartita", "lib/partite.js"], Ke: ["partitaDaSeguire", "lib/partite.js"], tt: ["competizione", "lib/partite.js"],
  nt: ["casaTrasferta", "lib/partite.js"], rt: ["valorePunteggio", "lib/partite.js"], it: ["classeStato", "lib/partite.js"],
  at: ["testoStato", "lib/partite.js"], Oe: ["giocaSquadra", "lib/partite.js"],
  M: ["CAMPIONATI", "lib/campionati.js"], fe: ["campionatoValido", "lib/campionati.js"], pe: ["nomeCampionato", "lib/campionati.js"],
  me: ["unisciPartite", "lib/campionati.js"], We: ["CAMPIONATI_NAZIONALI", "lib/campionati.js"],
  qe: ["FUSO_ORARIO", "lib/date.js"], Je: ["giornoISO", "lib/date.js"], Ye: ["spostaGiorni", "lib/date.js"], Xe: ["oggi", "lib/date.js"],
  Ze: ["inizioSettimana", "lib/date.js"], Qe: ["formattaData", "lib/date.js"], $e: ["ora", "lib/date.js"], st: ["testoInizioPartita", "lib/date.js"],
  dt: ["caricaDatiEspn", "lib/espn.js"], he: ["leggiClassifica", "lib/espn.js"], _e: ["caricaClassifica", "lib/espn.js"],
  ye: ["numeroGol", "lib/avvisi.js"], be: ["chiaveEvento", "lib/avvisi.js"], xe: ["nuoviGol", "lib/avvisi.js"],
  Se: ["CHIAVE_SQUADRA", "lib/avvisi.js"], Ce: ["CHIAVE_SOLO_MIA", "lib/avvisi.js"], we: ["leggiSquadraPreferita", "lib/avvisi.js"],
  Te: ["salvaSquadraPreferita", "lib/avvisi.js"], Ee: ["leggiSoloMia", "lib/avvisi.js"], De: ["salvaSoloMia", "lib/avvisi.js"],
  ke: ["TIPI_AVVISO", "lib/avvisi.js"], Ae: ["CHIAVE_AVVISI", "lib/avvisi.js"], je: ["AVVISI_PREDEFINITI", "lib/avvisi.js"],
  Me: ["leggiAvvisi", "lib/avvisi.js"], Ne: ["salvaAvvisi", "lib/avvisi.js"], Pe: ["numeroPunteggio", "lib/avvisi.js"],
  Fe: ["chiaveCartellino", "lib/avvisi.js"], Ie: ["infoPartita", "lib/avvisi.js"], Le: ["avvisiSquadra", "lib/avvisi.js"],
  Re: ["mostraNotifica", "lib/avvisi.js"], ze: ["CHIAVE_STORICO_GOL", "lib/avvisi.js"], Be: ["leggiStoricoGol", "lib/avvisi.js"],
  Ve: ["salvaStoricoGol", "lib/avvisi.js"], He: ["audioGolAttivo", "lib/avvisi.js"],
  j: ["Bandiera", "components/Bandiera.jsx"],
  ge: ["COLONNE_CLASSIFICA", "components/Classifiche.jsx"], ve: ["Classifiche", "components/Classifiche.jsx"],
  Ue: ["AvvisiGol", "components/AvvisiGol.jsx"], Ge: ["SceltaSquadra", "components/SceltaSquadra.jsx"],
  ot: ["Marcatori", "components/Marcatori.jsx"], ct: ["Eventi", "components/Eventi.jsx"], lt: ["Cronaca", "components/Cronaca.jsx"],
  ut: ["Formazioni", "components/Formazioni.jsx"], P: ["Stemma", "components/Stemma.jsx"], mt: ["Home", "components/Home.jsx"],
  ht: ["BarraSquadra", "components/BarraSquadra.jsx"], gt: ["AvvisoGiraTelefono", "components/AvvisoGiraTelefono.jsx"],
  _t: ["App", "App.jsx"], ft: ["etichettaConteggio", "App.jsx"], pt: ["etichettaPartite", "App.jsx"],
  vt: ["InstallaApp", "components/InstallaApp.jsx"],
  yt: ["linkSaveThatSecond", "components/AppCollegate.jsx"], bt: ["linkSlidingDoors", "components/AppCollegate.jsx"],
  xt: ["APP_COLLEGATE", "components/AppCollegate.jsx"], St: ["indirizzoFidato", "components/AppCollegate.jsx"],
  F: ["AppCollegate", "components/AppCollegate.jsx"],
};
const ALIAS = { et: "T", N: "ce" }; // et = T, N = ce: alias da eliminare
const RIMUOVI = new Set(["u", "l", "c", "de", "A"]); // env, React, ReactDOM, runtime JSX

// variabili locali dei componenti e delle funzioni principali (chiave: nome minificato della funzione)
const LOCALI = {
  _t: {
    e: "settimana", t: "setSettimana", n: "partite", r: "setPartite", i: "caricamento", a: "setCaricamento",
    o: "errore", s: "setErrore", c: "richiesteFallite", u: "setRichiesteFallite", d: "ricevutoAlle", f: "setRicevutoAlle",
    m: "ultimoAggiornamento", h: "setUltimoAggiornamento", _: "secondiDaAggiornamento", v: "setSecondiDaAggiornamento",
    y: "filtroStato", b: "setFiltroStato", x: "giornoScelto", ee: "setGiornoScelto", S: "partitaScelta", w: "setPartitaScelta",
    T: "dettaglio", E: "setDettaglio", te: "erroreDettaglio", ne: "setErroreDettaglio", re: "sincronizzazione",
    ie: "setSincronizzazione", ae: "schedaDettaglio", oe: "setSchedaDettaglio", se: "filtroEventi", O: "setFiltroEventi",
    de: "rifDettaglio", fe: "scorrimento", he: "setScorrimento", ge: "pannello", _e: "setPannello", ye: "resetClassifiche",
    be: "setResetClassifiche", xe: "rifElenco", Se: "rifIntestazioniCampionato", Ce: "squadraPreferita",
    ke: "setSquadraPreferita", Ae: "soloMia", Pe: "setSoloMia", Fe: "avvisi", Ie: "setAvvisi", Le: "cambiaAvvisi",
    Re: "cambiaSquadraPreferita", ze: "cambiaSoloMia", Be: "formazioniEsterne", Ve: "setFormazioniEsterne",
    He: "ultimaRichiestaFormazioni", We: "vista", Ge: "setVista", qe: "rifVista", st: "partiteOggi", _t: "setPartiteOggi",
    vt: "rifPartiteOggi", yt: "rifPartite", bt: "ultimoGiroCompleto", xt: "ultimoDettaglio", St: "partitaDaAprire",
    F: "campionato", Ct: "setCampionato", wt: "avvisoParziale", Tt: "setAvvisoParziale", Et: "campionatoDiPartita",
    Dt: "generazione", Ot: "generazioneDettaglio", kt: "liveInCorso", At: "settimanaInCorso", jt: "dettagliInCorso",
    Mt: "giorniSettimana", Nt: "caricaGiorno", Pt: "caricaSettimana", Ft: "aggiornaLive", It: "caricaDettaglio",
    Lt: "apriCampionatoDaHome", Rt: "scegliCampionato", zt: "scegliGiorno", Bt: "cambiaSettimana", Vt: "apriPartita",
    Ht: "partiteCampionato", Ut: "partiteInCorso", Wt: "giorniConPartite", Gt: "partiteGiorno", Kt: "partiteFiltrate",
    qt: "ordineStato", Jt: "ordineCampionato", Yt: "orario", Xt: "elencoPartite", Zt: "partita", I: "datiDettaglio",
    Qt: "partitaCompleta", $t: "casa", en: "trasferta", tn: "rose", nn: "haTitolari", rn: "cercaFormazioniEsterne",
    an: "roseComplete", on: "apriScheda", sn: "eventiNormalizzati", cn: "ultimaAzione", ln: "aggiornaTutto",
  },
  Ue: {
    o: "statoSquadra", s: "formazioniAvvisate", c: "rifPartite", u: "accodaAvvisi", d: "permessoNotifiche",
    f: "setPermessoNotifiche", m: "chiediNotifiche", h: "storicoGol", g: "coda", _: "setCoda", v: "avvisoCorrente",
    y: "setAvvisoCorrente", b: "audioAttivo", x: "setAudioAttivo", ee: "audioInCaricamento", S: "setAudioInCaricamento",
    w: "erroreAudio", T: "setErroreAudio", E: "contestoAudio", D: "bufferBoato", te: "audioSbloccato", ne: "sorgenteAudio",
    re: "avvisiSuonati", ie: "rifCampionato", ae: "nelCampionato", oe: "rifSoloSquadra", se: "rifAvvisi", O: "rifPreferita",
    k: "audioPronto", ce: "setAudioPronto", le: "boatoInAttesa", ue: "toccaPerSentire", de: "setToccaPerSentire",
    j: "suonaBoato", M: "avviaBoato", fe: "rifMenu", pe: "chiudiMenu", me: "attivaAudio", he: "cambiaAudio", ge: "provaAvviso",
  },
  ve: { r: "classifiche", i: "setClassifiche", a: "errori", o: "setErrori", s: "caricamento", c: "setCaricamento",
        u: "rifPannello", d: "rifSezioni", f: "aggiorna" },
  F: { e: "rifVideo", t: "muto", n: "setMuto", r: "serveTocco", i: "setServeTocco", a: "VOLUME", o: "audioVoluto",
       s: "rifRiproduci", c: "cambiaAudioVideo", u: "ritorno", d: "setRitorno", f: "linkSts", m: "setLinkSts", h: "tornaIndietro" },
  Ge: { n: "squadre", r: "setSquadre", i: "nonDisponibile", a: "setNonDisponibile", o: "opzioni" },
  ht: { l: "partiteSquadra", u: "partitaSquadra", d: "casa", f: "trasferta", p: "inCorso", m: "daGiocare" },
  ct: { a: "FILTRI", o: "visibili", s: "tuttiCartellini", c: "gruppiCartellini", l: "cartellini", u: "altriEventi", d: "mostraCartellini" },
  lt: { i: "ordine", a: "setOrdine", o: "voci", s: "vociOrdinate" },
  ut: { n: "RUOLI" },
  mt: { r: "inCorso" },
  vt: { e: "richiestaInstallazione", t: "setRichiestaInstallazione", n: "installata", r: "setInstallata" },
  P: { n: "errore", r: "setErrore", i: "logo" },
  gt: { e: "chiuso", t: "setChiuso" },
  E: { t: "tipo", n: "testo", r: "doppioGiallo", i: "genere", a: "partecipanti", o: "coinvolti", s: "cambio", c: "cartellino",
       l: "squadraTesto", u: "infortunio", d: "etichetta", f: "descrizione" },
  se: { n: "testo", r: "evento", i: "etichetta", a: "descrizione", o: "squadra", s: "tradotta", c: "corrispondenza", l: "minuto" },
  xe: { n: "gol" },
  Le: { i: "avvisi" },
  dt: { t: "parametri", n: "partitaId", r: "campionato", i: "daEspn" },
};

// ---------------------------------------------------------------- 1. pulizia generale
traverse(ast, {
  // `testo` senza ${} -> "testo"
  TemplateLiteral(p) {
    if (p.parent.type === "TaggedTemplateExpression") return;
    if (p.node.expressions.length === 0) p.replaceWith(t.stringLiteral(p.node.quasis[0].value.cooked));
  },
  // !0 / !1 -> true / false ; void 0 -> undefined
  UnaryExpression(p) {
    const { operator, argument } = p.node;
    if (operator === "!" && t.isNumericLiteral(argument) && (argument.value === 0 || argument.value === 1))
      p.replaceWith(t.booleanLiteral(argument.value === 0));
    else if (operator === "void" && t.isNumericLiteral(argument, { value: 0 })) p.replaceWith(t.identifier("undefined"));
  },
});

// ---------------------------------------------------------------- 2. React, env, runtime JSX
const hooksUsati = new Set();
traverse(ast, {
  MemberExpression(p) {
    const { object, property } = p.node;
    if (t.isIdentifier(object, { name: "l" }) && !p.scope.getBinding("l")?.path.findParent((x) => x.isFunction())) {
      // (0, l.useState) -> useState
      if (t.isIdentifier(property) && /^use[A-Z]/.test(property.name)) {
        hooksUsati.add(property.name);
        const target = p.parentPath.isSequenceExpression() ? p.parentPath : p;
        target.replaceWith(t.identifier(property.name));
      }
    }
  },
});
traverse(ast, {
  VariableDeclarator(p) {
    if (p.parentPath.parentPath.isProgram() && t.isIdentifier(p.node.id, { name: "_" })) {
      // _ = {...env}.VITE_SOSFANTA_RELAY || ""
      p.node.init = t.logicalExpression("||",
        t.memberExpression(t.memberExpression(t.metaProperty(t.identifier("import"), t.identifier("meta")), t.identifier("env")), t.identifier("VITE_SOSFANTA_RELAY")),
        t.stringLiteral(""));
    }
  },
});

// ---------------------------------------------------------------- 3. dichiarazioni top-level: una per istruzione
const body = ast.program.body;
const nuovo = [];
for (const st of body) {
  if (t.isVariableDeclaration(st) && st.declarations.length > 1) {
    for (const d of st.declarations) nuovo.push(t.variableDeclaration("const", [d]));
  } else if (t.isVariableDeclaration(st)) {
    nuovo.push(t.variableDeclaration("const", st.declarations));
  } else nuovo.push(st);
}
ast.program.body = nuovo;

// ricrea gli scope dopo la modifica
traverse(ast, { Program(p) { p.scope.crawl(); p.stop(); } });

let programPath;
traverse(ast, { Program(p) { programPath = p; p.stop(); } });
const scope = programPath.scope;

// env: u.X -> import.meta.env.X, e rimuove u
const metaEnv = () => t.memberExpression(t.metaProperty(t.identifier("import"), t.identifier("meta")), t.identifier("env"));
for (const ref of scope.getBinding("u").referencePaths) ref.replaceWith(metaEnv());

// rimuove le dichiarazioni di React, ReactDOM, runtime JSX ed env
for (const nome of RIMUOVI) {
  const b = scope.getBinding(nome);
  if (b && b.path.parentPath.node) b.path.parentPath.remove();
}
programPath.scope.crawl();

// ---------------------------------------------------------------- 4. nomi locali, poi top-level, poi props
const funzioneTop = (nome) => {
  const b = programPath.scope.getBinding(nome);
  if (!b) throw new Error("manca " + nome);
  return b.path;
};
for (const [fn, mappa] of Object.entries(LOCALI)) {
  const fp = funzioneTop(fn);
  const fscope = fp.isFunction() ? fp.scope : fp.get("init").scope;
  for (const [vecchio, nuovoNome] of Object.entries(mappa)) {
    const b = fscope.getOwnBinding(vecchio);
    if (!b) { console.warn("  (locale non trovata " + fn + "." + vecchio + ")"); continue; }
    fscope.rename(vecchio, nuovoNome);
  }
}
const fileDi = new Map(); // nome nuovo -> file
for (const [vecchio, [nuovoNome, file]] of Object.entries(TOP)) {
  if (!programPath.scope.getBinding(vecchio)) { console.warn("  (top non trovata " + vecchio + ")"); continue; }
  programPath.scope.rename(vecchio, nuovoNome);
  fileDi.set(nuovoNome, file);
}
// alias: et -> T, N -> ce (ora con i nomi nuovi, che nessuna variabile locale oscura)
for (const [alias, vero] of Object.entries(ALIAS)) {
  const b = programPath.scope.getBinding(alias);
  for (const ref of b.referencePaths) ref.node.name = TOP[vero][0];
  b.path.parentPath.remove();
}
programPath.scope.crawl();
// props destrutturate dei componenti: { league: e } -> { league }
for (const st of programPath.get("body")) {
  if (!st.isFunctionDeclaration() || !/^[A-Z]/.test(st.node.id.name)) continue;
  const par = st.get("params.0");
  if (!par || !par.isObjectPattern()) continue;
  for (const prop of par.get("properties")) {
    const key = prop.node.key.name;
    let val = prop.get("value");
    if (val.isAssignmentPattern()) val = val.get("left");
    if (!val.isIdentifier() || val.node.name === key) continue;
    if (st.scope.hasBinding(key, true)) { console.warn("  (prop in conflitto " + st.node.id.name + "." + key + ")"); continue; }
    st.scope.rename(val.node.name, key);
    if (!prop.get("value").isAssignmentPattern()) prop.node.shorthand = true;
  }
}
programPath.scope.crawl();

// ---------------------------------------------------------------- 5. dipendenze fra istruzioni (prima del JSX)
const istruzioni = programPath.get("body");
const nomeDi = (st) =>
  st.isFunctionDeclaration() ? st.node.id.name : st.isVariableDeclaration() ? st.node.declarations[0].id.name : null;
const dipendenze = new Map(); // nodo istruzione -> Set di nomi top-level usati
for (const st of istruzioni) dipendenze.set(st.node, new Set());
for (const [nome, b] of Object.entries(programPath.scope.bindings)) {
  for (const ref of b.referencePaths) {
    const top = ref.findParent((x) => x.parentPath && x.parentPath.isProgram());
    if (top && nomeDi(top) !== nome) dipendenze.get(top.node).add(nome);
  }
}

// ---------------------------------------------------------------- 6. jsx(...) -> JSX
const isJsxCall = (n) =>
  t.isCallExpression(n) &&
  ((t.isSequenceExpression(n.callee) && t.isMemberExpression(n.callee.expressions[1]) &&
    t.isIdentifier(n.callee.expressions[1].object, { name: "A" }) &&
    ["jsx", "jsxs"].includes(n.callee.expressions[1].property.name)));
const isFragment = (n) => t.isMemberExpression(n) && t.isIdentifier(n.object, { name: "A" }) && n.property.name === "Fragment";
let usaFragmentConKey = false;

function figlio(n) {
  if (t.isJSXElement(n) || t.isJSXFragment(n)) return n;
  if (t.isStringLiteral(n)) {
    const s = n.value;
    if (s && !/[{}<>\n&]/.test(s) && s === s.trim() && !/\s\s/.test(s)) return t.jsxText(s);
    return t.jsxExpressionContainer(n);
  }
  return t.jsxExpressionContainer(n);
}
function attributo(chiave, valore) {
  const nome = t.jsxIdentifier(chiave);
  if (t.isBooleanLiteral(valore, { value: true })) return t.jsxAttribute(nome, null);
  if (t.isStringLiteral(valore) && !/["\n\\&]/.test(valore.value)) return t.jsxAttribute(nome, t.stringLiteral(valore.value));
  return t.jsxAttribute(nome, t.jsxExpressionContainer(valore));
}
traverse(ast, {
  CallExpression: {
    exit(p) {
      const n = p.node;
      if (!isJsxCall(n)) return;
      const [tipo, props, key] = n.arguments;
      const attr = [];
      let figli = [];
      if (props && t.isObjectExpression(props)) {
        for (const pr of props.properties) {
          if (t.isSpreadElement(pr)) { attr.push(t.jsxSpreadAttribute(pr.argument)); continue; }
          const k = t.isIdentifier(pr.key) ? pr.key.name : pr.key.value;
          if (k === "children") {
            figli = t.isArrayExpression(pr.value) ? pr.value.elements.map(figlio) : [figlio(pr.value)];
          } else attr.push(attributo(k, pr.value));
        }
      }
      if (key) attr.unshift(attributo("key", key));
      if (isFragment(tipo)) {
        if (key) {
          usaFragmentConKey = true;
          const nm = t.jsxIdentifier("Fragment");
          p.replaceWith(t.jsxElement(t.jsxOpeningElement(nm, attr), t.jsxClosingElement(t.jsxIdentifier("Fragment")), figli));
        } else p.replaceWith(t.jsxFragment(t.jsxOpeningFragment(), t.jsxClosingFragment(), figli));
        return;
      }
      const nome = t.isStringLiteral(tipo) ? tipo.value : tipo.name;
      const chiuso = figli.length === 0;
      p.replaceWith(
        t.jsxElement(
          t.jsxOpeningElement(t.jsxIdentifier(nome), attr, chiuso),
          chiuso ? null : t.jsxClosingElement(t.jsxIdentifier(nome)),
          figli,
          chiuso,
        ),
      );
    },
  },
});

// ---------------------------------------------------------------- 7. divisione in file
const perFile = new Map();
let render = null;
for (const st of ast.program.body) {
  let nome = t.isFunctionDeclaration(st) ? st.id.name : t.isVariableDeclaration(st) ? st.declarations[0].id.name : null;
  if (!nome) { render = st; continue; }
  const file = fileDi.get(nome);
  if (!file) throw new Error("istruzione senza file: " + nome);
  if (!perFile.has(file)) perFile.set(file, []);
  perFile.get(file).push(st);
}
const rel = (da, a) => {
  let r = path.posix.relative(path.posix.dirname(da), a).replace(/\.(jsx?)$/, "");
  return r.startsWith(".") ? r : "./" + r;
};
const INTESTAZIONI = {
  "config.js": "Impostazioni di base: indirizzo dell'app e modalità statica (GitHub Pages).",
  "lib/nomi.js": "Nomi delle squadre: confronto tra nomi scritti in modi diversi e nomi in italiano.",
  "lib/sosfanta.js": "Formazioni ufficiali da SOS Fanta quando ESPN non le ha ancora.",
  "lib/eventi.js": "Eventi della partita (gol, cartellini, cambi) presi da ESPN e tradotti in italiano.",
  "lib/cronaca.js": "Traduzione in italiano della cronaca minuto per minuto di ESPN.",
  "lib/partite.js": "Stato delle partite (in corso, da giocare, terminate) e funzioni di supporto.",
  "lib/campionati.js": "Elenco dei campionati e delle coppe seguiti dall'app.",
  "lib/date.js": "Date e orari, sempre in ora italiana (Europe/Rome).",
  "lib/espn.js": "Lettura dei dati da ESPN: partite, dettaglio partita e classifiche.",
  "lib/avvisi.js": "Avvisi: gol, formazioni, inizio, intervallo, fine ed espulsioni; preferenze salvate.",
};
const scritti = [];
for (const [file, sts] of perFile) {
  const nomiQui = new Set(sts.map((s) => (t.isFunctionDeclaration(s) ? s.id.name : s.declarations[0].id.name)));
  const imp = new Map();
  for (const s of sts)
    for (const dep of dipendenze.get(s) || []) {
      if (nomiQui.has(dep)) continue;
      const f = fileDi.get(dep);
      if (!f) throw new Error(file + ": dipendenza senza file " + dep);
      if (!imp.has(f)) imp.set(f, new Set());
      imp.get(f).add(dep);
    }
  const codice = sts.map((s) => "export " + generate(s, { jsescOption: { minimal: true } }).code).join("\n\n");
  const hooks = [...hooksUsati].filter((h) => new RegExp("\\b" + h + "\\(").test(codice));
  const righe = [];
  if (INTESTAZIONI[file]) righe.push("// " + INTESTAZIONI[file]);
  const daReact = [...hooks, ...(usaFragmentConKey && /<Fragment/.test(codice) ? ["Fragment"] : [])];
  if (daReact.length) righe.push(`import { ${daReact.sort().join(", ")} } from "react";`);
  for (const [f, nomi] of [...imp].sort((a, b) => a[0].localeCompare(b[0])))
    righe.push(`import { ${[...nomi].sort().join(", ")} } from "${rel(file, f)}";`);
  const testo = righe.join("\n") + "\n\n" + codice + "\n";
  const dest = path.join(OUT, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, testo);
  scritti.push(file);
}
// main.jsx
const main = `// Punto di partenza: monta l'app nella pagina.
import { createRoot } from "react-dom/client";
import App from "./App";
import AppCollegate from "./components/AppCollegate";
import InstallaApp from "./components/InstallaApp";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <InstallaApp />
    <AppCollegate />
  </>,
);
`;
fs.writeFileSync(path.join(OUT, "main.jsx"), main);
// i componenti principali anche come export default
for (const [file, nome] of [["App.jsx", "App"], ["components/AppCollegate.jsx", "AppCollegate"], ["components/InstallaApp.jsx", "InstallaApp"]])
  fs.appendFileSync(path.join(OUT, file), `\nexport default ${nome};\n`);
console.log("render originale:", generate(render).code.slice(0, 200));
console.log("file scritti:", scritti.length + 1);
