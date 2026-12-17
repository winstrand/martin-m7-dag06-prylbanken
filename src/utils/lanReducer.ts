// Steg 1 · En reducer är en ren funktion: (gammalt state, handling) → nytt state.
// Den ändrar ALDRIG det gamla statet. Den bygger en ny lista. Det gör den enkel att testa utan React.
import type { Lan, LanAction } from '../types.ts'

export const MIN_DAGAR = 1
export const MAX_DAGAR = 14

// Hjälp som hindrar oss från att glömma en handling i switch. Om alla fall är hanterade är action av typen never.
function ingenMer(action: never): never {
  throw new Error(`Okänd handling: ${JSON.stringify(action)}`)
}

// UPPGIFT: Fyll i varje case i switch. Returnera alltid en NY lista (aldrig push eller splice):
//   "laggTill":   om pryl inte är ledig, eller redan finns i listan: returnera state oförändrat.
//                 annars: [...state, { pryl: action.pryl, dagar: MIN_DAGAR }]
//   "taBort":     state.filter(...) utan lånet med det id:t
//   "andraDagar": klämm dagar mellan MIN_DAGAR och MAX_DAGAR (Math.min / Math.max)
//                 state.map(...) där rätt lån får nytt dagar: { ...l, dagar }
//   "tomma":      returnera en tom lista
export function lanReducer(state: Lan[], action: LanAction): Lan[] {
  switch (action.typ) {
    case 'laggTill':
      if (
        !action.pryl.ledig ||
        state.some((l) => l.pryl.id === action.pryl.id)
      ) {
        return state
      }
      return [...state, { pryl: action.pryl, dagar: MIN_DAGAR }]
    case 'taBort':
      return state.filter((l) => l.pryl.id !== action.id)
    case 'andraDagar':
      return state.map((l) => {
        if (l.pryl.id === action.id) {
          const dagar = Math.min(MAX_DAGAR, Math.max(MIN_DAGAR, action.dagar))
          return { ...l, dagar }
        }
        return l
      })
    case 'tomma':
      return []
    default:
      return ingenMer(action)
  }
}

// UPPGIFT: summan av pris per dag gånger dagar för alla lån (tips: reduce, startvärde 0).
export function totalSumma(lan: Lan[]): number {
  return lan.reduce((sum, l) => sum + l.pryl.prisPerDag * l.dagar, 0)
}
