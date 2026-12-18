// Dag 6 · useReducer håller i Mina lån. (Dag 5: data från ett API.)
// Steg 4 · UPPGIFT: byt de två raderna 'const lan' och 'const dispatch' mot useReducer(lanReducer, []). useEffect kör kod EFTER att komponenten ritats: här startar vi hämtningen.
import { useEffect, useReducer, useState } from 'react'
import Layout from './components/Layout.tsx'
import Prylar from './components/Prylar.tsx'
import Filter from './components/Filter.tsx'
import Card from './components/Card.tsx'
import Laddar from './components/Laddar.tsx'
import Lanelista from './components/Lanelista.tsx'
import Felmeddelande from './components/Felmeddelande.tsx'
import { hamtaPrylar } from './api/prylar.ts'
import { toggleFavorit } from './utils/favoriter.ts'
import { filtreraPrylar, tomtFilter } from './utils/filter.ts'
import { lanReducer } from './utils/lanReducer.ts'
import type { Filter as FilterTyp, Hamtning } from './types.ts'

export default function App() {
  const [favoriter, setFavoriter] = useState<number[]>([])
  // useReducer: som useState, men ändringarna beskrivs som handlingar (actions) och samlas i EN reducer-funktion.
  // dispatch({ typ: "laggTill", pryl }) skickar en handling. Reducern räknar ut nästa state.
  // UPPGIFT: const [lan, dispatch] = useReducer(lanReducer, []);   (importera useReducer från react)
  const [lan, dispatch] = useReducer(lanReducer, [])
  const [filter, setFilter] = useState<FilterTyp>(tomtFilter)
  // Ett state för hela hämtningen: laddar, fel eller klar (med data).
  const [hamtning, setHamtning] = useState<Hamtning>({ status: 'laddar' })
  // Räknare som ändras vid "Försök igen". Ändras den körs effekten om.
  const [forsok, setForsok] = useState(0)

  useEffect(() => {
    // AbortController låter oss avbryta hämtningen om komponenten försvinner eller effekten körs om.
    const controller = new AbortController()

    hamtaPrylar(controller.signal)
      .then((prylar) => setHamtning({ status: 'klar', prylar }))
      .catch((err: unknown) => {
        // Ett avbrott är inget riktigt fel: det händer med flit (t.ex. i StrictMode). Ignorera det.
        if (err instanceof DOMException && err.name === 'AbortError') return
        const meddelande = err instanceof Error ? err.message : 'Något gick fel'
        setHamtning({ status: 'fel', meddelande })
      })

    // Städfunktionen körs innan effekten körs igen, och när komponenten tas bort.
    return () => controller.abort()
    // [forsok]: kör om effekten när forsok ändras. Tom lista [] hade betytt: kör bara en gång.
  }, [forsok])

  function hanteraToggle(id: number) {
    setFavoriter(toggleFavorit(favoriter, id))
  }

  function forsokIgen() {
    setHamtning({ status: 'laddar' })
    setForsok(forsok + 1)
  }

  // Tidiga returns per läge. TypeScript förstår att hamtning.prylar finns när status är "klar".
  function innehall() {
    if (hamtning.status === 'laddar') return <Laddar />
    if (hamtning.status === 'fel') {
      return (
        <Felmeddelande
          meddelande={hamtning.meddelande}
          onForsokIgen={forsokIgen}
        />
      )
    }

    const synliga = filtreraPrylar(hamtning.prylar, filter)
    return (
      <>
        <Filter filter={filter} onChange={setFilter} />
        <p className="antal" aria-live="polite">
          Visar {synliga.length} av {hamtning.prylar.length} prylar
        </p>
        {synliga.length === 0 ? (
          <p>Inga prylar matchar dina filter.</p>
        ) : (
          <Prylar
            prylar={synliga}
            favoriter={favoriter}
            lanadeIds={lan.map((l) => l.pryl.id)}
            onLana={(pryl) => dispatch({ typ: 'laggTill', pryl })}
            onToggleFavorit={hanteraToggle}
          />
        )}
      </>
    )
  }

  return (
    <Layout antalFavoriter={favoriter.length}>
      {innehall()}
      <Lanelista lan={lan} dispatch={dispatch} />
      <Card rubrik="Så funkar det">
        <ol>
          <li>Hitta en pryl hos en granne.</li>
          <li>Tryck på Låna.</li>
          <li>Hämta, använd och lämna tillbaka.</li>
        </ol>
      </Card>
    </Layout>
  )
}
