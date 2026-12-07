# Cronagol: i sorgenti

Questa cartella contiene il codice modificabile di Cronagol (React + Vite).
La cartella principale del repository contiene invece l'app già compilata,
quella che GitHub Pages pubblica su https://c1962-2012.github.io/cronagol/

## Da dove vengono

I sorgenti originali sono andati persi con la formattazione del PC (dicembre 2026):
su GitHub c'era solo l'app compilata. Il 7/12/2026 sono stati ricostruiti dal file
compilato `assets/index-DNjbUJYh.js`, poi confrontati con l'app originale pagina per
pagina (home, elenco partite, classifiche, dettaglio con cronaca, eventi, formazioni,
statistiche, squadra preferita, avvisi, link alle altre app): il risultato è identico.

I nomi di funzioni e componenti sono stati reinventati in italiano; dentro le funzioni
alcune variabili hanno ancora nomi brevi (`e`, `t`, `n`) ereditati dal file compilato.

## Struttura

- `src/main.jsx` – avvio dell'app
- `src/App.jsx` – la schermata principale: calendario, elenco partite, dettaglio
- `src/components/` – i pezzi dell'interfaccia (Home, Classifiche, AvvisiGol, Cronaca, Eventi, Formazioni, …)
- `src/lib/` – la logica: dati ESPN, traduzione della cronaca, avvisi, date, campionati
- `src/styles.css` – la grafica
- `public/` – file copiati così come sono: audio, font, icone, service worker, manifest

## Comandi

Serve Node.js. La prima volta: `npm install`

- `npm run dev` – avvia l'app in prova su http://localhost:5180/cronagol/
- `npm run build` – compila in `dist/`
- `npm run pubblica` – compila e copia il risultato nella cartella principale del
  repository; poi commit e push per metterla online
