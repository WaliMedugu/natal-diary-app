import { useEffect, useState } from 'react'
import { Hand } from 'lucide-react'
import { useUser, uid } from '../lib/store'
import { formatRelative } from '../lib/date'

/** Count kicks, rolls and flutters; 10 in 2 hours is the usual reassurance. */
export default function KickCounter() {
  const { data, update } = useUser()
  const active = data.kicks.find((k) => !k.end)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = window.setInterval(() => tick((n) => n + 1), 1000)
    return () => window.clearInterval(id)
  }, [active])

  const start = () => update((d) => ({ ...d, kicks: [{ id: uid(), start: Date.now(), count: 0 }, ...d.kicks] }))
  const kick = () => update((d) => ({ ...d, kicks: d.kicks.map((k) => (k.id === active?.id ? { ...k, count: k.count + 1 } : k)) }))
  const stop = () => update((d) => ({ ...d, kicks: d.kicks.map((k) => (k.id === active?.id ? { ...k, end: Date.now() } : k)) }))

  const elapsed = active ? Date.now() - active.start : 0
  const mins = Math.floor(elapsed / 60000)
  const secs = Math.floor((elapsed % 60000) / 1000)
  const history = data.kicks.filter((k) => k.end).slice(0, 4)

  if (active) {
    return (
      <div className="text-center">
        <p className="text-[12px] text-slate">{mins}:{String(secs).padStart(2, '0')} elapsed · aim for 10 movements</p>
        <button type="button" onClick={kick} className="mx-auto my-5 flex h-32 w-32 flex-col items-center justify-center rounded-full bg-rose text-white shadow-lg transition active:scale-95">
          <span className="font-serif text-[40px] font-semibold leading-none">{active.count}</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-white/85">Tap each kick</span>
        </button>
        {active.count >= 10 && <p className="mb-3 rounded-[13px] bg-blush px-3 py-2 text-[12px] font-medium text-rose">10 movements — lovely! You can stop counting.</p>}
        {elapsed > 2 * 3_600_000 && active.count < 10 && (
          <p className="mb-3 rounded-[13px] bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700">
            Fewer than 10 movements in 2 hours. Please contact your clinic or go to hospital now.
          </p>
        )}
        <button type="button" onClick={stop} className="app-btn-ghost w-full">Finish session</button>
      </div>
    )
  }

  return (
    <div>
      <p className="mb-4 text-[13px] leading-relaxed text-slate">
        Lie on your left side when your baby is usually active and tap for every kick, roll or flutter.
        Most babies make 10 movements within 2 hours — often much sooner.
      </p>
      <button type="button" onClick={start} className="app-btn w-full"><Hand size={15} /> Start counting</button>
      {history.length > 0 && (
        <ul className="mt-4 divide-y divide-edge">
          {history.map((k) => (
            <li key={k.id} className="flex justify-between py-2 text-[12px]">
              <span className="text-slate">{formatRelative(k.start)}</span>
              <span className="font-semibold text-coal">{k.count} in {Math.max(1, Math.round((k.end! - k.start) / 60000))} min</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
