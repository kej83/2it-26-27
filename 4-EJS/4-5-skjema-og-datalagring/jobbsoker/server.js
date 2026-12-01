import express from "express";
import { sokere, lagre } from "./sokere.js";

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false })); // gjør skjemadata tilgjengelig i req.body

// Viser skjemaet
app.get("/", (req, res) => {
  res.render("skjema");
});

// Tar imot skjemaet og lagrer søkeren
app.post("/registrer", (req, res) => {
  const soker = {
    fornavn: req.body.fornavn,
    etternavn: req.body.etternavn,
    alder: Number(req.body.alder),
    forerkort: req.body.forerkort === "ja",
  };

  sokere.push(soker);
  lagre(); // skriver lista til sokere.json
  res.redirect("/sokere");
});

// Viser alle søkerne
app.get("/sokere", (req, res) => {
  res.render("sokere", { sokere: sokere });
});

app.listen(3000, () => {
  console.log("Serveren kjører på http://localhost:3000");
});
