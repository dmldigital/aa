/**
 * Anzeigen-Kennung (gclid, gbraid, wbraid): Kommt jemand über eine Google-Anzeige, steht die Klick-Kennung in der Adresse. Damit sie
 * auch auf der nächsten Seite (z. B. „Angebot anfragen“ auf /kontakt/) noch da ist, hängen wir sie an die internen Links der Seite an.
 * Es wird nichts im Browser gespeichert (kein Cookie, kein lokaler Speicher). `senden.ts` schreibt die Kennung beim Absenden eines
 * Formulars als Zeile „Quelle“ in die Anfrage, so sieht der Betrieb, welche Anfragen aus der Anzeige kamen.
 */
const NAMEN = ['gclid', 'gbraid', 'wbraid'];

export function anzeigenKennung(): { name: string; wert: string } | null {
  const p = new URLSearchParams(location.search);
  for (const name of NAMEN) {
    const wert = p.get(name);
    if (wert && /^[\w-]{10,200}$/.test(wert)) return { name, wert };
  }
  return null;
}

const k = anzeigenKennung();
if (k) {
  document.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    const roh = a.getAttribute('href') ?? '';
    if (!roh || roh.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(roh)) return;
    try {
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || NAMEN.some((n) => u.searchParams.has(n))) return;
      u.searchParams.set(k.name, k.wert);
      a.href = u.pathname + u.search + u.hash;
    } catch {
      /* ungültige Adresse: unverändert lassen */
    }
  });
}
