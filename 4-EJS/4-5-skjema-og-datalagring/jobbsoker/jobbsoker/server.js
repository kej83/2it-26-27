import express from "express";
import { sokere } from "./sokere.js";

const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false })); // gjør skjemadata tilgjengelig i req.body

// Viser skjemaet
app.get("/", (req, res) => {
  res.render("skjema");
});

// <form method="post" action="/registrer">
// Tar imot skjemaet og lagrer søkeren
app.post("/registrer", (req, res) => {
  const soker = {
    fornavn: req.body.fornavn,
    etternavn: req.body.etternavn,
    alder: Number(req.body.alder),
    forerkort: req.body.forerkort === "ja",
  };

  sokere.push(soker);
  res.redirect("/sokere");
});

// Viser alle søkerne
app.get("/sokere", (req, res) => {
  res.render("sokere", { sokere: sokere });
});

app.listen(3000, () => {
  console.log("Serveren kjører på http://localhost:3000");
});
