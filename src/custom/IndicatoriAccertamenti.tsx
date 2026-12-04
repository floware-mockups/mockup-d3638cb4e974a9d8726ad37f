// @ts-nocheck
import { customTicker, customTimers } from "../customGuard.ts";
const __mk = customTicker("IndicatoriAccertamenti");
const { setTimeout, setInterval, clearTimeout, clearInterval } = customTimers("IndicatoriAccertamenti");
import { Card, Field, useTable, type SectionProps } from "../floware";

function numero(testo: string) {__mk();
  const valore = Number(testo.replaceAll("€", "").split(".").join("").replace(",", ".").trim());
  return Number.isFinite(valore) ? valore : 0;
}

export default function IndicatoriAccertamenti({ pageId }: SectionProps) {__mk();
  const table = useTable(pageId);
  if (!table) return null;
  const iStato = table.column("Stato pagamento");
  const iServizio = table.column("Servizio");
  const iAccertato = table.column("Importo accertato");
  const iAgevolazione = table.column("Agevolazione ISEE");
  const iStanziato = table.column("Importo stanziato");
  if (iStato < 0 || iServizio < 0 || iAccertato < 0) {
    return <Card title="Indicatori aggiornati dai dati"><p>Per il riepilogo servono le colonne Stato pagamento, Servizio e Importo accertato.</p></Card>;
  }
  let nonPagati = 0;
  let totaleNonPagato = 0;
  let agevolate = 0;
  let incassato = 0;
  let stanziamento = 0;
  const servizi = new Map<string, { conteggio: number; importo: number }>();
  for (const riga of table.rows) {__mk();
    const importo = numero(riga[iAccertato] || "");
    if (riga[iStato] !== "Pagato") {
      nonPagati += 1;
      totaleNonPagato += importo;
      const servizio = riga[iServizio] || "Servizio non indicato";
      const gruppo = servizi.get(servizio) || { conteggio: 0, importo: 0 };
      servizi.set(servizio, { conteggio: gruppo.conteggio + 1, importo: gruppo.importo + importo });
    } else {
      incassato += importo;
    }
    if (iAgevolazione >= 0 && riga[iAgevolazione] === "Sì") agevolate += 1;
    if (iStanziato >= 0) stanziamento += numero(riga[iStanziato] || "");
  }
  const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  const percentuale = new Intl.NumberFormat("it-IT", { style: "percent", maximumFractionDigits: 2 });
  return (
    <Card title="Indicatori aggiornati dai dati">
      <h3 className="mb-3 font-semibold">Accertamenti non pagati</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-(--mk-subtle) p-4"><Field label="Numero di accertamenti non pagati"><strong className="text-2xl">{nonPagati}</strong></Field></div>
        <div className="rounded-lg bg-(--mk-subtle) p-4"><Field label="Importo totale non pagato"><strong className="text-2xl">{euro.format(totaleNonPagato)}</strong></Field></div>
      </div>
      <p className="my-3 text-sm text-(--mk-muted)">Sono inclusi tutti gli stati diversi da «Pagato», anche quelli vuoti. Il totale somma gli importi accertati e non indica necessariamente importi scaduti.</p>
      <h3 className="mb-3 font-semibold">Non pagati per servizio</h3>
      {servizi.size === 0 ? <p>Nessun accertamento non pagato.</p> : <div className="grid gap-3 sm:grid-cols-2">{[...servizi.entries()].map(([servizio, gruppo]) => (
        (__mk(), <div key={servizio} className="rounded-lg border border-(--mk-border) p-4">
          <h4 className="mb-2 font-semibold">{servizio}</h4>
          <Field label="Accertamenti non pagati">{gruppo.conteggio}</Field>
          <Field label="Importo non pagato">{euro.format(gruppo.importo)}</Field>
        </div>)
      ))}</div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {iAgevolazione >= 0 && <Field label="Pratiche con agevolazione ISEE">{agevolate}</Field>}
        <Field label="Incassato: importi accertati con stato Pagato">{euro.format(incassato)}</Field>
        {iStanziato >= 0 && <><Field label="Stanziamento complessivo">{euro.format(stanziamento)}</Field><Field label="Incassato sullo stanziamento">{stanziamento !== 0 ? percentuale.format(incassato / stanziamento) : "Non calcolabile"}</Field></>}
      </div>
      <p className="mt-3 text-sm text-(--mk-muted)">Gli indicatori si ricalcolano quando vengono aggiunte, modificate o rimosse righe. Le modifiche restano in memoria.</p>
    </Card>
  );
}
