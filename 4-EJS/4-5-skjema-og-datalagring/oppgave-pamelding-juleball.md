# Oppgave: Påmelding til juleballet

Elevrådet trenger en nettside der elevene kan melde seg på juleballet. Du lager den med Express og EJS. I del 1 følger du stegene. I del 2 må du finne ut av ting selv.

## Oppdraget

Leder av elevrådet har sendt deg denne meldingen:

> Hei! Juleballet er fredag 18. desember, og vi trenger en påmeldingsside. Folk må skrive navn og klasse, velge mat, og si om de tar med en gjest. Kjøkkenet må vite hvor mye mat de skal lage, og vi har bare plass til 120. Hilsen Amira, elevrådet

I del 1 lager du en app med disse adressene:

| Adresse | Metode | Hva skjer |
| --- | --- | --- |
| `/` | GET | Viser påmeldingsskjemaet |
| `/meld-pa` | POST | Tar imot skjemaet, lagrer deltakeren og sender deg videre til lista |
| `/paameldte` | GET | Viser alle som har meldt seg på |

Deltakerne lagres i filen `paameldte.json`, slik at de ikke forsvinner når serveren starter på nytt. I del 2 bygger du videre på appen med det elevrådet og kjøkkenet trenger.

## Del 1: Steg for steg

### Steg 1: Prosjektet

Lag mappa `juleball`, åpne den i VS Code og kjør:

```bash
npm init -y
npm pkg set type=module
npm install express ejs
npm pkg set scripts.dev="node --watch server.js"
```

Lag denne strukturen:

```text
juleball/
├── server.js
├── paameldte.js
├── paameldte.json   ← lages av programmet første gang noen melder seg på
├── package.json
└── views/
    ├── skjema.ejs
    └── paameldte.ejs
```

### Steg 2: Lagringen og serveren

`paameldte.js` tar seg av lagringen. Den leser påmeldingene fra `paameldte.json` når serveren starter, og har en funksjon som skriver dem til fila:

```javascript
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const FIL = "paameldte.json";

// Ved oppstart: les påmeldingene fra fila hvis den finnes, ellers start med en tom liste
export const paameldte = existsSync(FIL) ? JSON.parse(readFileSync(FIL, "utf-8")) : [];

// Skriver hele lista til fila. Kalles etter hver endring.
export function lagre() {
  writeFileSync(FIL, JSON.stringify(paameldte, null, 2));
}
```

- `existsSync` sjekker om fila finnes. Første gang finnes den ikke, og da starter vi med en tom array.
- `JSON.parse` gjør teksten i fila om til en array, og `JSON.stringify` gjør arrayen om til tekst igjen. Det så du i notatappen i den første Node-økta.
- Mens serveren kjører, ligger lista i minnet. Fila leses bare når serveren starter, og skrives hver gang `lagre()` blir kalt.

Start `server.js` slik:

```javascript
import express from "express";
import { paameldte, lagre } from "./paameldte.js";

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false }));

// Viser påmeldingsskjemaet
app.get("/", (req, res) => {
  res.render("skjema");
});

// Rutene for /meld-pa og /paameldte kommer her i steg 4 og 5

app.listen(3000, () => {
  console.log("Serveren kjører på http://localhost:3000");
});
```

`express.urlencoded` gjør at dataene fra skjemaet havner i `req.body`. Uten den linja er `req.body` tom.

### Steg 3: Skjemaet

`views/skjema.ejs`:

```html
<!doctype html>
<html lang="no">
<head>
  <meta charset="utf-8">
  <title>Påmelding til juleballet</title>
</head>
<body>
  <h1>Påmelding til juleballet</h1>
  <p>Fredag 18. desember kl. 19 i kantina. Billetten koster 250 kr.</p>

  <form method="post" action="/meld-pa">
    <p>
      <label for="fornavn">Fornavn</label><br>
      <input id="fornavn" name="fornavn" required>
    </p>
    <p>
      <label for="etternavn">Etternavn</label><br>
      <input id="etternavn" name="etternavn" required>
    </p>
    <p>
      <label for="klasse">Klasse</label><br>
      <select id="klasse" name="klasse" required>
        <option value="">Velg</option>
        <option value="VG1">VG1</option>
        <option value="VG2">VG2</option>
        <option value="VG3">VG3</option>
      </select>
    </p>
    <p>
      <label for="matvalg">Matvalg</label><br>
      <select id="matvalg" name="matvalg" required>
        <option value="">Velg</option>
        <option value="vanlig">Vanlig</option>
        <option value="vegetar">Vegetar</option>
        <option value="vegansk">Vegansk</option>
        <option value="glutenfri">Glutenfri</option>
      </select>
    </p>
    <p>
      <label for="billetter">Antall billetter (1, eller 2 hvis du tar med en gjest)</label><br>
      <input id="billetter" name="billetter" type="number" min="1" max="2" value="1" required>
    </p>
    <button type="submit">Meld meg på</button>
  </form>

  <p><a href="/paameldte">Se hvem som er påmeldt</a></p>
</body>
</html>
```

Slik henger skjemaet sammen med serveren:

- `method="post"` og `action="/meld-pa"` betyr at skjemaet sendes til ruten `app.post("/meld-pa", ...)`.
- `name` på hvert felt blir navnet i `req.body`. Feltet med `name="klasse"` havner i `req.body.klasse`.
- Fra en `<select>` er det `value` på valgt `<option>` som sendes, ikke teksten som vises.
- `required`, `min` og `max` gjør at nettleseren stopper skjemaet hvis noe mangler eller er feil.

Start med `npm run dev` og åpne `http://localhost:3000`. Skjemaet vises, men sender du det, får du *Cannot POST /meld-pa*. Ruten finnes ikke ennå. Det fikser du i neste steg.

### Steg 4: Ta imot skjemaet

Legg denne ruten i `server.js`, der kommentaren står:

```javascript
// Tar imot skjemaet og lagrer deltakeren
app.post("/meld-pa", (req, res) => {
  const deltaker = {
    fornavn: req.body.fornavn,
    etternavn: req.body.etternavn,
    klasse: req.body.klasse,
    matvalg: req.body.matvalg,
    billetter: Number(req.body.billetter),
  };

  paameldte.push(deltaker);
  lagre(); // skriver lista til paameldte.json
  res.redirect("/paameldte");
});
```

Slik virker ruten:

1. `app.post` svarer på skjemaer som sendes med `method="post"`. Vanlige lenker og adresser du skriver inn, er `GET`.
2. Vi lager et objekt av feltene i `req.body`. Alt fra et skjema er tekst, så antall billetter gjøres om med `Number()`.
3. `push` legger deltakeren bakerst i arrayen i minnet.
4. `lagre()` skriver hele lista til `paameldte.json`. Uten denne linja ville påmeldingen bare ligget i minnet og forsvunnet ved neste omstart.
5. `res.redirect` sender nettleseren videre til lista, i stedet for å vise en side direkte.

### Steg 5: Lista over påmeldte

Legg til ruten under `/meld-pa`:

```javascript
// Viser alle som har meldt seg på
app.get("/paameldte", (req, res) => {
  res.render("paameldte", { paameldte: paameldte });
});
```

`views/paameldte.ejs`:

```html
<!doctype html>
<html lang="no">
<head>
  <meta charset="utf-8">
  <title>Påmeldte</title>
</head>
<body>
  <h1>Påmeldte til juleballet</h1>

  <% if (paameldte.length === 0) { %>
    <p>Ingen har meldt seg på ennå.</p>
  <% } else { %>
    <p><%= paameldte.length %> har meldt seg på.</p>
    <table>
      <tr><th>Navn</th><th>Klasse</th><th>Matvalg</th><th>Billetter</th></tr>
      <% paameldte.forEach((deltaker) => { %>
        <tr>
          <td><%= deltaker.fornavn %> <%= deltaker.etternavn %></td>
          <td><%= deltaker.klasse %></td>
          <td><%= deltaker.matvalg %></td>
          <td><%= deltaker.billetter %></td>
        </tr>
      <% }); %>
    </table>
  <% } %>

  <p><a href="/">Meld på en til</a></p>
</body>
</html>
```

### Steg 6: Test og lagre

Sjekk at alt virker:

- [ ] `/paameldte` viser «Ingen har meldt seg på ennå» før noen har meldt seg på.
- [ ] Meld på tre personer med ulike valg. Etter hver påmelding havner du på lista, og den nye personen står nederst.
- [ ] Prøv å sende skjemaet uten å velge klasse. Nettleseren skal stoppe deg.
- [ ] Åpne *Network*-fanen (F12) og meld på en person. Klikk på forespørselen til `meld-pa`, og finn dataene fra skjemaet under *Payload*. Statuskoden er 302, som betyr «gå videre til en annen side».
- [ ] Åpne `paameldte.json` i VS Code og se hvordan dataene er lagret.
- [ ] Stopp serveren med Ctrl+C og start den igjen. Er påmeldingene fortsatt der?

Lagre med Git når alt virker.

**Tenk over:** Hva ville skjedd hvis `/meld-pa` viste lista direkte med `res.render` i stedet for `res.redirect`, og du trykket F5 på siden etterpå? Prøv gjerne.

## Del 2: Finn ut selv

Nå får du bare beskrivelsen av hva elevrådet og kjøkkenet trenger, og et kort hint. Hvordan du løser det, bestemmer du selv. Ta oppgavene i rekkefølge, test grundig, og lagre med Git etter hver oppgave.

### 1. Hvor mange kommer?

Elevrådet vil se nederst på `/paameldte` hvor mange billetter som er solgt til sammen, og hvor mye penger det blir. En billett koster 250 kr.

Hint: en variabel som starter på 0, og `forEach`.

### 2. Mat til kjøkkenet

Kjøkkenet trenger å vite hvor mange porsjoner de skal lage av hver type mat. Regn med at gjesten spiser det samme som den som meldte seg på, så hver billett er én porsjon. Vis oversikten på `/paameldte`.

Eksempel: Kari tar vegetar og 2 billetter, og Ola tar vanlig og 1 billett. Da blir det 2 vegetar og 1 vanlig.

### 3. Takk for påmeldingen

Etter påmeldingen skal man ikke havne på lista, men på en egen side, for eksempel `/takk/3`, som sier «Takk, Kari! Du er påmeldt med 2 billetter. Å betale: 500 kr.»

Hint: hver deltaker trenger en `id`, slik meldingene hadde i klassechatten. Siden finner deltakeren med `req.params`. Husk at serveren kan starte på nytt: hvilken `id` får neste deltaker da? Den må ikke være lik en som allerede ligger i fila.

### 4. Ikke stol på nettleseren

`required` i skjemaet kan lett omgås. Høyreklikk på et felt, velg *Inspiser*, slett `required` og send skjemaet tomt. Prøv også å endre `max="2"` og bestille 50 billetter.

Få serveren til å sjekke dataene selv. Er noe galt, skal skjemaet vises på nytt med en feilmelding og statuskode 400, og ingenting skal lagres. Sjekk minst at begge navnene er fylt ut (ikke bare mellomrom), at klassen er VG1, VG2 eller VG3, og at antall billetter er 1 eller 2.

Hint: `res.render("skjema", { feil: "..." })`. Etter dette kan forsiden plutselig gi feilen *feil is not defined*. Hvorfor, og hvordan fikser du det?

### 5. Fullt

Det er bare plass til 120 personer.

- Skjemaet skal vise hvor mange plasser som er ledige.
- Når det er fullt, skal skjemaet byttes ut med «Juleballet er fullt».
- Serveren skal ikke ta imot en påmelding med flere billetter enn det er plass til, selv om noen sender skjemaet uten å gå via siden.

Tips: test med en lavere grense enn 120, for eksempel 5, så slipper du å melde på 120 personer.

### 6. Utfordringer

- **Behold det som er skrevet:** Når skjemaet vises på nytt etter en feil, er alt man skrev borte. Få feltene, også nedtrekkslistene, til å beholde verdiene.
- **Én klasse om gangen:** Lag `/klasse/:klasse`, som bare viser påmeldte fra én klasse, og lenker til VG1, VG2 og VG3 øverst på lista.
- **Meld av:** Legg til en knapp «Meld av» ved hver deltaker på lista. Knappen er et lite skjema med `method="post"` og `action="/avmeld/ID"`. Ruten skal fjerne deltakeren og lagre fila. Hint: `findIndex` finner plassen i arrayen, og `splice` fjerner et element. Hvorfor bør dette være et skjema med POST, og ikke en vanlig lenke?

Når du er ferdig, lager du en `README.md` som forklarer hvordan appen startes og hvilke adresser den har. Last prosjektet opp til GitHub.