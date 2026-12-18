// Steg 3 · Händelser: kortet får veta om det är favorit och en funktion att anropa vid klick.
import type { Pryl } from '../types.ts'
import { formatPris } from '../utils/format.ts'
import StatusBadge from './StatusBadge.tsx'
import Button from './Button.tsx'
import styles from './PrylKort.module.css'

type PrylKortProps = {
  pryl: Pryl
  favorit: boolean
  lanad: boolean // finns prylen redan i Mina lån?
  onLana: (pryl: Pryl) => void // anropas när man trycker på Låna
  // Funktionstyp: tar emot ett tal (id) och ger inget tillbaka (void).
  onToggleFavorit: (id: number) => void
}

export default function PrylKort({
  pryl,
  favorit,
  lanad,
  onLana,
  onToggleFavorit
}: PrylKortProps) {
  return (
    <article className={styles.kort}>
      <div className={styles.bild} aria-hidden="true">
        {pryl.emoji}
      </div>
      <h3>{pryl.namn}</h3>
      <p className={styles.kategori}>{pryl.kategori}</p>
      <p className={styles.agare}>Ägare: {pryl.agare}</p>
      <p className={styles.pris}>{formatPris(pryl.prisPerDag)} per dag</p>
      <StatusBadge ledig={pryl.ledig} />
      {/* UPPGIFT: Låna-knappen ska vara avstängd om prylen är utlånad ELLER redan finns i Mina lån (lanad),
          anropa onLana(pryl) vid klick och visa texten "I din lista" när lanad är true, annars "Låna". */}
      <Button disabled={!pryl.ledig || lanad} onClick={() => onLana(pryl)}>
        {lanad ? 'I din lista' : 'Låna'}
      </Button>
      {/* Favoritknapp: pressed berättar om den är nedtryckt. onClick anropar funktionen vi fick som prop. */}
      <Button
        variant="sekundar"
        pressed={favorit}
        etikett={`Favorit: ${pryl.namn}`}
        onClick={() => onToggleFavorit(pryl.id)}
      >
        {favorit ? '♥' : '♡'}
      </Button>
    </article>
  )
}
