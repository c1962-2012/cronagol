// Formazioni ufficiali da SOS Fanta quando ESPN non le ha ancora.
import { BASE, SOSFANTA_RELAY, STATICO } from "../config";
import { stessaSquadra } from "./nomi";

export function urlSosFanta() {
  if (typeof location > "u") return "";
  let e = /^(localhost|127\.0\.0\.1|192\.168\.)/.test(location.hostname);
  return STATICO ? (e ? BASE + "api/sosfanta" : SOSFANTA_RELAY) : "/api/sosfanta";
}

export const decodificaEntita = (e) =>
  e
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&#(\d+);/g, (e, t) => String.fromCharCode(+t))
    .replace(/&#x([0-9a-f]+);/gi, (e, t) => String.fromCharCode(parseInt(t, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&agrave;/g, "à")
    .replace(/&egrave;/g, "è")
    .replace(/&eacute;/g, "é")
    .replace(/&igrave;/g, "ì")
    .replace(/&ograve;/g, "ò")
    .replace(/&ugrave;/g, "ù")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

export const testoPulito = (e) =>
  decodificaEntita(decodificaEntita(e).replace(/<[^>]+>/g, " "))
    .replace(/[ \s]+/g, " ")
    .trim();

export const REPARTI = ["G", "D", "M", "M", "F"];

export function formazioneDaTesto(e, t) {
  let n = t
      .split(";")
      .map((e) =>
        e
          .split(",")
          .map((e) => e.replace(/\(.*?\)/g, "").trim())
          .filter(Boolean),
      )
      .filter((e) => e.length),
    r = n.flatMap((e, t) =>
      e.map((e) => ({
        starter: true,
        jersey: "",
        athlete: {
          displayName: e,
        },
        position: {
          abbreviation: t === 0 ? "G" : t === n.length - 1 ? "F" : REPARTI[Math.min(t, 3)],
        },
      })),
    );
  return {
    name: e,
    formation:
      n.length > 2
        ? n
            .slice(1)
            .map((e) => e.length)
            .join("-")
        : "",
    roster: r,
    source: "SOS Fanta",
  };
}

export function estraiFormazioni(e, t, n) {
  for (let r of e.split(/<item[\s>]/).slice(1)) {
    let e = testoPulito((r.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ""),
      i = e.toLowerCase();
    if (!i.includes("formazion") || !i.includes("ufficial") || i.includes("probabil")) continue;
    let a = e.match(/([A-Za-zÀ-ÿ' .]+?)\s*-\s*([A-Za-zÀ-ÿ' .]+?)(?:[,:|]|$)/) || [];
    if (
      !a[1] ||
      !a[2] ||
      (!(stessaSquadra(a[1], t) && stessaSquadra(a[2], n)) &&
        !(stessaSquadra(a[1], n) && stessaSquadra(a[2], t)))
    )
      continue;
    let o = testoPulito((r.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/) || [])[1] || ""),
      s = [...o.matchAll(/FORMAZIONI UFFICIALI[^:;]{0,40}:/g)],
      c = s[s.length - 1],
      l = c ? o.slice((c.index || 0) + c[0].length) : o,
      u = [],
      d = /([A-ZÀ-Ü][A-ZÀ-Ü' .]{2,30}?)\s*(?:\((\d(?:-\d){2,3})\))?\s*[-–:]\s*([^.]*?;[^.]*?)\./g,
      f;
    for (; (f = d.exec(l)) && u.length < 2; ) {
      let e = formazioneDaTesto(f[1].trim(), f[3]);
      f[2] && (e.formation = f[2]), e.roster.length >= 10 && u.push(e);
    }
    if (u.length) return u;
  }
  return [];
}

export async function formazioniSosFanta(e, t) {
  let n = urlSosFanta();
  if (!n) return [];
  let r = await fetch(n, {
    cache: "no-store",
  });
  return r.ok ? estraiFormazioni(await r.text(), e, t) : [];
}
