import { useSettings } from '@raff/core/settings'
import { iqd } from '@raff/core/format'

export default function Ticker() {
  const st = useSettings()
  const items = st.ticker.filter((t) => t.trim()).map((t) => t.replace('{free}', iqd(st.freeFrom)))
  const row = items.map((t, i) => (
    <span className="ticker-item" key={t + i}>{t}<i aria-hidden>✦</i></span>
  ))
  return (
    <div className="ticker" role="marquee" aria-label="أخبار المتجر">
      <div className="ticker-track">
        <div className="ticker-row">{row}</div>
        <div className="ticker-row" aria-hidden>{row}</div>
      </div>
    </div>
  )
}
