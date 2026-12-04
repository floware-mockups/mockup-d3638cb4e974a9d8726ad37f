// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("PannelloComplessivo");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("PannelloComplessivo");
import { Card, Field, Button, useTable, usePrototype } from "../floware";

function numero(testo: string) {__mk();
  const n = Number(testo.replaceAll("€", "").split(".").join("").replace(",", ".").trim());
  return Number.isFinite(n) ? n : 0;
}

function conta(tabella, nome) {__mk();
  const indice = tabella.column(nome);
  const gruppi = new Map();
  if (indice < 0) return [];
  for (const riga of tabella.rows) {__mk();
    const valore = riga[indice] || "Non indicato";
    gruppi.set(valore, (gruppi.get(valore) || 0) + 1);
  }
  return [...gruppi.entries()];
}

export default function PannelloComplessivo(props) {__mk();
  const richieste = useTable("richieste");
  const pagamenti = useTable("accertamenti-pagamenti");
  const tariffe = useTable("tariffe");
  const modelli = useTable("modelli");
  const { navigate } = usePrototype();
  if (!richieste || !pagamenti || !tariffe || !modelli) return <Card title="Pannello complessivo"><p>Una delle pagine collegate non è disponibile.</p></Card>;
  const iStato = richieste.column("Stato");
  const iServizio = richieste.column("Servizio");
  const iPagamento = pagamenti.column("Stato pagamento");
  const iImporto = pagamenti.column("Importo accertato");
  const iServizioPagamento = pagamenti.column("Servizio");
  const iTariffa = tariffe.column("Importo");
  const iPeriodicita = tariffe.column("Periodicità");
  const iServizioTariffa = tariffe.column("Servizio");
  if (iStato < 0 || iServizio < 0 || iPagamento < 0 || iImporto < 0 || iServizioPagamento < 0 || iTariffa < 0 || iPeriodicita < 0 || iServizioTariffa < 0) return <Card title="Pannello complessivo"><p>Per il riepilogo servono le colonne Stato, Servizio, Stato pagamento, Importo accertato, Importo e Periodicità nelle rispettive pagine.</p></Card>;
  const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  const daVerificare = richieste.rows.filter((r) => (__mk(), r[iStato] === "Da verificare")).length;
  const saldate = pagamenti.rows.filter((r) => (__mk(), r[iPagamento] === "Pagato"));
  const aperte = pagamenti.rows.filter((r) => (__mk(), r[iPagamento] !== "Pagato"));
  const somma = (righe) => (__mk(), righe.reduce((totale, r) => (__mk(), totale + numero(r[iImporto] || "")), 0));
  const servizi = [...new Set([...richieste.rows.map((r) => (__mk(), r[iServizio])), ...pagamenti.rows.map((r) => (__mk(), r[iServizioPagamento]))])];
  const indicatori = [
    { titolo: "Richieste totali", valore: richieste.rows.length, nota: "Righe della pagina Richieste" },
    { titolo: "Richieste da verificare", valore: daVerificare, nota: "Stato Da verificare" },
    { titolo: "Accertamenti da pagare", valore: aperte.length, nota: euro.format(somma(aperte)) + " non registrati come Pagato" },
    { titolo: "Pagamenti registrati", valore: saldate.length, nota: euro.format(somma(saldate)) + " con stato Pagato" }
  ];
  const gruppiTariffe = new Map();
  for (const r of tariffe.rows) {__mk();
    const chiave = (r[iServizioTariffa] || "Non indicato") + " · " + (r[iPeriodicita] || "Periodicità non indicata");
    const elenco = gruppiTariffe.get(chiave) || [];
    gruppiTariffe.set(chiave, elenco.concat([numero(r[iTariffa] || "")]));
  }
  return <Card title="Pannello di controllo complessivo">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{indicatori.map((dato) => (__mk(), <div key={dato.titolo} className="rounded-lg bg-(--mk-subtle) p-3"><Field label={dato.titolo}><strong className="text-2xl">{dato.valore}</strong></Field><p className="text-sm text-(--mk-muted)">{dato.nota}</p></div>))}</div>
    <p className="my-3 text-sm text-(--mk-muted)">Dati in memoria aggiornati dalle righe, non dagli indicatori statici. «Da pagare» comprende tutti gli stati diversi da Pagato, inclusa In attesa; non indica necessariamente una scadenza superata. Totale accertato: {euro.format(somma(pagamenti.rows))}.</p>
    <div className="grid gap-4 md:grid-cols-2">
      <Card title="Richieste per servizio e stato">{servizi.map((servizio) => {__mk();
        const righe = richieste.rows.filter((r) => (__mk(), r[iServizio] === servizio));
        const stati = [...new Set(righe.map((r) => (__mk(), r[iStato])))];
        const incassi = saldate.filter((r) => (__mk(), r[iServizioPagamento] === servizio));
        const residui = aperte.filter((r) => (__mk(), r[iServizioPagamento] === servizio));
        return <div key={servizio} className="mb-4 border-b border-(--mk-divider) pb-3"><h3 className="font-semibold">{servizio || "Non indicato"} · {righe.length} richieste</h3>{stati.map((stato) => {__mk();
          const n = righe.filter((r) => (__mk(), r[iStato] === stato)).length;
          return <div key={stato} className="my-2"><p className="text-sm">{stato || "Non indicato"}: {n}</p><div className="h-2 rounded bg-(--mk-subtle)"><div className="h-2 rounded bg-(--mk-primary)" style={{ width: (n / Math.max(1, righe.length) * 100) + "%" }} /></div></div>;
        })}<p className="text-sm">Incassato: {euro.format(somma(incassi))} · Da pagare: {euro.format(somma(residui))}</p></div>;
      })}</Card>
      <Card title="Accertamenti per stato">{conta(pagamenti, "Stato pagamento").map(([stato, n]) => (__mk(), <Field key={stato} label={stato}>{n} · {euro.format(somma(pagamenti.rows.filter((r) => (__mk(), (r[iPagamento] || "Non indicato") === stato))))}</Field>))}<Button variant="link" onClick={() => (__mk(), navigate("accertamenti-pagamenti"))}>Apri accertamenti e pagamenti</Button></Card>
      <Card title="Tariffe per servizio e periodicità"><p className="text-sm text-(--mk-muted)">{tariffe.rows.length} voci tariffarie. Intervalli separati per periodicità, non sommabili.</p>{[...gruppiTariffe.entries()].map(([chiave, valori]) => (__mk(), <Field key={chiave} label={chiave}>{valori.length} voci · {euro.format(Math.min(...valori))} – {euro.format(Math.max(...valori))}</Field>))}<Button variant="link" onClick={() => (__mk(), navigate("tariffe"))}>Apri tariffe</Button></Card>
      <Card title="Istanze e solleciti"><p>{modelli.rows.length} documenti presenti</p>{conta(modelli, "Tipo modello").map(([tipo, n]) => (__mk(), <Field key={tipo} label={tipo}>{n}</Field>))}<h3 className="mt-3 font-semibold">Stato dei documenti</h3>{conta(modelli, "Stato").map(([stato, n]) => (__mk(), <Field key={stato} label={stato}>{n}</Field>))}<Button variant="link" onClick={() => (__mk(), navigate("modelli"))}>Apri modelli</Button></Card>
    </div>
  </Card>;
}
