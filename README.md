# MacroBite Lab

Interaktive Lernseiten zum Projekt MacroBite im Fach WMC (4EHIF, HTL Spengergasse).
MacroBite ist eine Rezeptverwaltung: eine Express-API mit SQLite und Prisma (`macrobite-api`) und darauf eine WebApp mit Next.js (`macrobite-webapp`).
Jede Einheit besteht aus kleinen Experimenten mit Animationen und endet mit einem Quiz.
Die Seiten sind auf Englisch.

Online: https://michel-spg.github.io/macrobite-lab/

## Einheiten

| Nr. | Seite | Thema |
|-----|-------|-------|
| 01 | `01-spa.html` | SPA: Angular und React im Vergleich |
| 02 | `02-api.html` | Rezept-API einrichten: Route, Controller, Service, ESM, Watch-Modus |
| 03 | `03-webapp.html` | Rezept-WebApp mit der API: App Router, Daten am Server laden, Bilder, Fehler, `.env` |
| 04 | `04-prisma.html` | SQLite und Prisma: Schema, Client, kaskadierendes Löschen, Arbeitsablauf |
| 05 | `05-post-delete.html` | POST und DELETE in der API: Middleware-Kette, Body, Statuscodes, Postman |
| 06 | `06-server-actions.html` | Rezepte anlegen mit Server Actions: CORS, `"use server"`, `useActionState` |
| 07 | `07-testing.html` | Die WebApp testen: Vitest, Testing Library, MSW, Playwright |

`index.html` ist die Übersicht mit dem Gesamtfortschritt, `legal.html` enthält Impressum und Datenschutz.

## Aufbau

```
index.html              Übersicht aller Einheiten
NN-thema.html           eine Seite pro Einheit
legal.html              Impressum und Datenschutz
assets/lab.css          gemeinsames Layout, helle und dunkle Darstellung
assets/lab.js           Einheitenliste, Kapitelleiste, Fortschritt, Quiz und Zuordnungsspiele
assets/theme.js         setzt die Darstellung, bevor die Seite gezeichnet wird
```

Die Seiten sind reines HTML, CSS und JavaScript ohne Build-Schritt und ohne externe Abhängigkeiten.

## Lokal ansehen

`index.html` im Browser öffnen. Ein Server ist nicht nötig.

## Fortschritt

Erledigte Experimente werden nur im Browser gespeichert (`localStorage`, Schlüssel `macrobite-lab:progress`).
Zurücksetzen mit *Reset progress* auf der Übersicht.

## Neue Einheit hinzufügen

1. Seite `NN-thema.html` anlegen, im `<head>` `assets/lab.css` und `assets/theme.js` einbinden.
2. Eintrag in `UNITS` in `assets/lab.js` ergänzen.
3. Anzahl der Experimente in `totals` in `index.html` eintragen.
4. Neue `localStorage`-Schlüssel in `legal.html` aufführen.

## Veröffentlichung

GitHub Pages aus dem Branch `main`, Ordner `/` (Root).
Die Datei `.nojekyll` sorgt dafür, dass alle Dateien unverändert ausgeliefert werden.
