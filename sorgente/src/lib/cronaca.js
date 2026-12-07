// Traduzione in italiano della cronaca minuto per minuto di ESPN.
import { normalizzaEvento } from "./eventi";
import { nomeItaliano } from "./nomi";

export const FRASI_CRONACA = [
  ["from the right side of the six yard box", "dalla destra dell’area piccola"],
  ["from the left side of the six yard box", "dalla sinistra dell’area piccola"],
  ["from the centre of the six yard box", "dal centro dell’area piccola"],
  ["from a difficult angle on the right", "da posizione defilata sulla destra"],
  ["from a difficult angle on the left", "da posizione defilata sulla sinistra"],
  ["from long range on the right", "da lunga distanza sulla destra"],
  ["from long range on the left", "da lunga distanza sulla sinistra"],
  ["from very close range", "da distanza ravvicinata"],
  ["from the centre of the box", "dal centro dell’area"],
  ["from the right side of the box", "dalla destra dell’area"],
  ["from the left side of the box", "dalla sinistra dell’area"],
  ["from outside the box", "da fuori area"],
  ["from long range", "da lunga distanza"],
  ["is saved in the top centre of the goal", "parato nella parte alta e centrale della porta"],
  ["is saved in the centre of the goal", "parato al centro della porta"],
  ["is saved in the bottom left corner", "parato nell’angolo basso sinistro"],
  ["is saved in the bottom right corner", "parato nell’angolo basso destro"],
  ["is saved in the top left corner", "parato nell’angolo alto sinistro"],
  ["is saved in the top right corner", "parato nell’angolo alto destro"],
  ["is high and wide to the right", "alto e largo sulla destra"],
  ["is high and wide to the left", "alto e largo sulla sinistra"],
  ["is close, but misses to the right", "di poco fuori sulla destra"],
  ["is close, but misses to the left", "di poco fuori sulla sinistra"],
  ["is close, but misses the top right corner", "di poco fuori dall’angolo alto destro"],
  ["is close, but misses the top left corner", "di poco fuori dall’angolo alto sinistro"],
  ["is just a bit too high", "di poco sopra la traversa"],
  ["is too high", "alto sopra la traversa"],
  ["misses to the left", "fuori sulla sinistra"],
  ["misses to the right", "fuori sulla destra"],
  ["is blocked", "respinto dalla difesa"],
  ["to the bottom left corner", "nell’angolo basso sinistro"],
  ["to the bottom right corner", "nell’angolo basso destro"],
  ["to the top left corner", "nell’angolo alto sinistro"],
  ["to the top right corner", "nell’angolo alto destro"],
  ["to the centre of the goal", "al centro della porta"],
  ["to the high centre of the goal", "nella parte alta e centrale della porta"],
  ["with a cross following a set piece situation", "con un cross sugli sviluppi di un calcio piazzato"],
  ["following a set piece situation", "sugli sviluppi di un calcio piazzato"],
  ["following a fast break", "al termine di un contropiede"],
  ["following a corner", "sugli sviluppi di un calcio d’angolo"],
  ["with a through ball", "con un passaggio filtrante"],
  ["with a headed pass", "con una sponda di testa"],
  ["with a cross", "con un cross"],
  ["with a short corner", "con un angolo battuto corto"],
  ["with a pass", "con un passaggio"],
  ["converts the penalty with a", "trasforma il rigore con un"],
  ["from a direct free kick", "su calcio di punizione diretto"],
  ["right footed shot", "tiro di destro"],
  ["left footed shot", "tiro di sinistro"],
  ["header", "colpo di testa"],
  ["Assisted by", "Assist di"],
  ["is saved", "parato"],
  ["by", "da"],
];

export const ZONE_CAMPO = {
  "in the defensive half": "nella propria metà campo",
  "in the attacking half": "nella metà campo avversaria",
  "on the right wing": "sulla fascia destra",
  "on the left wing": "sulla fascia sinistra",
  "in the centre of the pitch": "a centrocampo",
  "on the right side": "sulla destra",
  "on the left side": "sulla sinistra",
};

export function traduciFrasi(e) {
  let t = e;
  for (let [e, n] of FRASI_CRONACA)
    t = t.replace(RegExp("\\b" + e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g"), n);
  return t;
}

export function ripulisciSpazi(e) {
  return e
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;])/g, "$1")
    .trim();
}

export function restaInglese(e) {
  return /\b(attempt|from|saved|misses|following|with|footed|shot|assisted|corner|box|range|yard|goal|the|is|was|after|right|left|high|wide|blocked)\b/i.test(
    e.replace(/\([^)]*\)/g, ""),
  );
}

export function traduciVoceCronaca(e, t = 0) {
  let testo = String(e.text || e.play?.text || "").trim(),
    evento = normalizzaEvento({
      ...e.play,
      text: testo,
      clock: e.time || e.play?.clock,
    }),
    etichetta = evento.label,
    descrizione = "",
    squadra = null,
    tradotta = true,
    corrispondenza;
  if (/Lineups are announced/i.test(testo))
    (etichetta = "Prepartita"),
      (descrizione = "Formazioni annunciate: i giocatori stanno effettuando il riscaldamento.");
  else if (/^First Half begins/i.test(testo))
    (etichetta = "Calcio d’inizio"), (descrizione = "È iniziato il primo tempo.");
  else if (/^Second Half begins/i.test(testo))
    (etichetta = "Inizio secondo tempo"), (descrizione = "È iniziato il secondo tempo.");
  else if (/^First Half ends/i.test(testo))
    (etichetta = "Intervallo"), (descrizione = testo.replace(/^First Half ends,?\s*/, "Fine primo tempo. "));
  else if (/^Second Half ends/i.test(testo))
    (etichetta = "Fine secondo tempo"),
      (descrizione = testo.replace(/^Second Half ends,?\s*/, "Fine secondo tempo. "));
  else if (/^Match ends/i.test(testo))
    (etichetta = "Fine partita"), (descrizione = testo.replace(/^Match ends,?\s*/, "Risultato finale: "));
  else if ((corrispondenza = testo.match(/^Fourth official has announced (\d+) minutes? of added time\.?$/i)))
    (etichetta = "Recupero"),
      (descrizione =
        "Il quarto uomo ha segnalato " +
        corrispondenza[1] +
        (corrispondenza[1] === "1" ? " minuto" : " minuti") +
        " di recupero.");
  else if ((corrispondenza = testo.match(/^Foul by (.+?) \(([^)]+)\)\.?$/i)))
    (etichetta = "Fallo"),
      (squadra = corrispondenza[2]),
      (descrizione = "Fallo commesso da " + corrispondenza[1] + " (" + squadra + ").");
  else if ((corrispondenza = testo.match(/^Hand\s?ball by (.+?) \(([^)]+)\)\.?$/i)))
    (etichetta = "Fallo di mano"),
      (squadra = corrispondenza[2]),
      (descrizione = "Fallo di mano di " + corrispondenza[1] + " (" + squadra + ").");
  else if ((corrispondenza = testo.match(/^(.+?) \(([^)]+)\) wins a free kick (.+?)\.?$/i)))
    (etichetta = "Calcio di punizione"),
      (squadra = corrispondenza[2]),
      (descrizione =
        corrispondenza[1] +
        " (" +
        squadra +
        ") conquista un calcio di punizione" +
        (ZONE_CAMPO[corrispondenza[3]] ? " " + ZONE_CAMPO[corrispondenza[3]] : "") +
        ".");
  else if ((corrispondenza = testo.match(/^Corner, (.+?)\. Conceded by (.+?)\.?$/i)))
    (etichetta = "Calcio d’angolo"),
      (squadra = corrispondenza[1]),
      (descrizione = "Calcio d’angolo per " + squadra + ". Ultimo tocco di " + corrispondenza[2] + ".");
  else if ((corrispondenza = testo.match(/^Offside, (.+?)\. (.+)$/i))) {
    (etichetta = "Fuorigioco"), (squadra = corrispondenza[1]);
    let e = corrispondenza[2].match(/(?:but )?([^,.]+?) is caught offside/i);
    descrizione = "Fuorigioco segnalato per " + squadra + (e ? ": " + e[1].trim() : "") + ".";
  } else if (/^Substitution,/i.test(testo)) {
    etichetta = "Sostituzione";
    let e = testo
      .replace(/ because of an injury\.?$/i, "")
      .match(/^Substitution,\s*(.+?)\.\s*(.+?) replaces (.+?)\.?$/i);
    (squadra = e?.[1] || evento.team),
      (descrizione =
        "Entra " +
        (e?.[2] || evento.playerIn || "un giocatore non indicato") +
        "; esce " +
        (e?.[3] || evento.playerOut || "un giocatore non indicato") +
        (squadra ? " (" + squadra + ")" : "") +
        (/because of an injury/i.test(testo) ? " per infortunio" : "") +
        ".");
  } else if ((corrispondenza = testo.match(/^Second yellow card to (.+?) \(([^)]+)\)(.*)$/i)))
    (etichetta = "Espulsione per doppia ammonizione"),
      (squadra = corrispondenza[2]),
      (descrizione =
        etichetta +
        " a " +
        corrispondenza[1] +
        " (" +
        squadra +
        ")" +
        (/bad foul/i.test(corrispondenza[3]) ? " per un fallo" : "") +
        ".");
  else if (
    (corrispondenza = testo.match(
      /^(.+?) \(([^)]+)\) has gone down, but the referee deems it simulation\.?$/i,
    ))
  )
    (etichetta = "Simulazione"),
      (squadra = corrispondenza[2]),
      (descrizione =
        corrispondenza[1] + " (" + squadra + ") cade a terra; l’arbitro giudica l’episodio una simulazione.");
  else if (
    (corrispondenza = testo.match(
      /^(.+?) \(([^)]+)\) is shown (?:the |a )?(second yellow card|yellow card|red card)(.*)$/i,
    ))
  ) {
    (squadra = corrispondenza[2]),
      (etichetta = /second/i.test(corrispondenza[3])
        ? "Espulsione per doppia ammonizione"
        : /red/i.test(corrispondenza[3])
          ? "Cartellino rosso"
          : "Cartellino giallo");
    let e = /bad foul/i.test(corrispondenza[4])
      ? " per un fallo"
      : /time wasting/i.test(corrispondenza[4])
        ? " per perdita di tempo"
        : /dissent|argument/i.test(corrispondenza[4])
          ? " per proteste"
          : /excessive celebration/i.test(corrispondenza[4])
            ? " per esultanza eccessiva"
            : "";
    descrizione = etichetta + " a " + corrispondenza[1] + " (" + squadra + ")" + e + ".";
  } else if (/^Delay in match/i.test(testo))
    (etichetta = "Interruzione"),
      (descrizione = evento.description || "Gioco momentaneamente interrotto."),
      (squadra = testo.match(/injury (.+?) \(([^)]+)\)/)?.[2] || null);
  else if (/^Delay over/i.test(testo))
    (etichetta = "Ripresa del gioco"), (descrizione = "Il gioco è ripreso dopo l’interruzione.");
  else if (/^(Attempt saved\.|Attempt missed\.|Attempt blocked\.|Goal!)/i.test(testo)) {
    let e = testo.startsWith("Goal!");
    etichetta = e
      ? "Gol"
      : testo.startsWith("Attempt saved")
        ? "Tiro parato"
        : testo.startsWith("Attempt missed")
          ? "Tiro fuori"
          : "Tiro respinto";
    let t = (
      e
        ? testo.replace(/^Goal!\s*[^.]+\.\s*/, "")
        : testo.replace(/^Attempt (?:saved|missed|blocked)\.\s*/, "")
    ).match(/^(.+?) \(([^)]+)\) (.+)$/);
    if (t) {
      squadra = t[2];
      let r = traduciFrasi(t[3]);
      restaInglese(r.replace(/Assist di [^.]+/g, "").replace(/da [^.(]+\([^)]+\)/g, ""))
        ? ((descrizione = etichetta + " di " + t[1] + " (" + squadra + ")."), (tradotta = false))
        : (descrizione =
            ((e ? testo.match(/^Goal!\s*([^.]+)\./)?.[1] + ". " : "") || "") +
            t[1] +
            " (" +
            squadra +
            "): " +
            r);
    } else
      (etichetta = evento.label === "Evento di partita" ? "Tiro" : evento.label),
        (descrizione =
          etichetta +
          (evento.player ? " di " + evento.player : "") +
          (evento.team ? " (" + evento.team + ")" : "") +
          "."),
        (tradotta = false);
  } else
    (corrispondenza = testo.match(/^(.+?) \(([^)]+)\) hits the (right post|left post|bar)(.*)$/i))
      ? ((etichetta = corrispondenza[3] === "bar" ? "Traversa" : "Palo"),
        (squadra = corrispondenza[2]),
        (descrizione =
          corrispondenza[1] +
          " (" +
          squadra +
          ") colpisce " +
          (corrispondenza[3] === "bar"
            ? "la traversa"
            : corrispondenza[3] === "right post"
              ? "il palo destro"
              : "il palo sinistro") +
          "."))
      : /^VAR Decision/i.test(testo)
        ? ((etichetta = "Decisione VAR"),
          (descrizione = /no goal/i.test(testo)
            ? "La verifica video annulla il gol."
            : /goal awarded/i.test(testo)
              ? "La verifica video conferma il gol."
              : /penalty/i.test(testo)
                ? "Decisione relativa a un calcio di rigore dopo la verifica video."
                : "Decisione arbitrale dopo la verifica video."))
        : /^Penalty /i.test(testo)
          ? ((etichetta = /saved/i.test(testo)
              ? "Rigore parato"
              : /missed/i.test(testo)
                ? "Rigore sbagliato"
                : /conceded/i.test(testo)
                  ? "Rigore concesso"
                  : "Calcio di rigore"),
            (descrizione =
              etichetta +
              (evento.player ? " · " + evento.player : "") +
              (evento.team ? " (" + evento.team + ")" : "") +
              "."))
          : ((descrizione =
              evento.description ||
              evento.label +
                (evento.player ? " · " + evento.player : "") +
                (evento.team ? " (" + evento.team + ")" : "") +
                "."),
            (tradotta = false));
  let minuto =
    e.time?.displayValue ||
    e.play?.clock?.displayValue ||
    (/^Lineups/i.test(testo)
      ? "Prima"
      : /^Match ends/i.test(testo)
        ? "Fine"
        : /^First Half begins/i.test(testo)
          ? "0′"
          : "–");
  return {
    id: String(e.sequence ?? t),
    sequence: Number(e.sequence ?? t),
    minute: minuto,
    label: etichetta,
    text: nomeItaliano(ripulisciSpazi(descrizione)),
    kind: evento.kind,
    player: evento.player,
    playerIn: evento.playerIn,
    playerOut: evento.playerOut,
    team: squadra || evento.team ? nomeItaliano(squadra || evento.team || "") : null,
    period: Number(e.play?.period?.number || 0),
    translated: tradotta,
  };
}

export function cronacaTradotta(e) {
  return (e || []).map(traduciVoceCronaca).sort((e, t) => e.sequence - t.sequence);
}
