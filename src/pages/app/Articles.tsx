import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, Chip, Disclaimer, Empty, Modal } from '../../components/ui'
import { IconChevronR, IconBookmark } from '../../components/icons'
import { useUser } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { ARTICLES, articleById, type Article, type ArticleTag } from '../../lib/content'

const FILTERS: ('Featured' | 'Saved' | ArticleTag)[] = ['Featured', 'Nutrition', 'Exercise', 'Sleep', 'Mental health', 'Warning signs', 'Newborn', 'Saved']

function Cover({ article, className = '' }: { article: Article; className?: string }) {
  const [a, b] = article.cover
  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} aria-hidden>
      <svg viewBox="0 0 100 100" className="h-3/4 w-3/4">
        {article.tag === 'Nutrition' && (<>
          <circle cx="50" cy="52" r="30" fill="#fff" />
          <circle cx="50" cy="52" r="23" fill="#7FA35C" />
          <circle cx="44" cy="48" r="6" fill="#5E8242" />
          <circle cx="56" cy="56" r="5" fill="#E8A33D" />
          <circle cx="52" cy="45" r="4" fill="#C94F4F" />
        </>)}
        {article.tag === 'Exercise' && (<>
          <circle cx="50" cy="26" r="8" fill="#fff" />
          <path d="M50 36v24M50 44l-14 8M50 44l14 -6M50 60l-10 18M50 60l12 16" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
        </>)}
        {article.tag === 'Sleep' && (<>
          <path d="M62 24a28 28 0 1 0 14 40 22 22 0 1 1-14-40z" fill="#fff" />
          <circle cx="30" cy="30" r="2.5" fill="#fff" /><circle cx="24" cy="48" r="1.8" fill="#fff" />
        </>)}
        {article.tag === 'Mental health' && (
          <path d="M50 78S20 60 20 40a14 14 0 0 1 30-6 14 14 0 0 1 30 6c0 20-30 38-30 38z" fill="#fff" />
        )}
        {article.tag === 'Warning signs' && (<>
          <path d="M50 18 84 78H16z" fill="#fff" />
          <path d="M50 40v18M50 66v1" stroke={b} strokeWidth="7" strokeLinecap="round" />
        </>)}
        {article.tag === 'Newborn' && (<>
          <circle cx="50" cy="40" r="16" fill="#fff" />
          <path d="M26 80c0-14 10-22 24-22s24 8 24 22z" fill="#fff" />
        </>)}
      </svg>
    </div>
  )
}

export default function Articles() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Featured')

  const open = params.get('a') ? articleById(params.get('a')!) : undefined
  const saved = new Set(data.savedArticles)
  const toggleSave = (id: string) =>
    update((d) => ({ ...d, savedArticles: d.savedArticles.includes(id) ? d.savedArticles.filter((x) => x !== id) : [...d.savedArticles, id] }))

  const forNow = useMemo(() => ARTICLES.filter((a) => a.trimesters.includes(g.trimester)), [g.trimester])
  const featured = forNow[0] ?? ARTICLES[0]
  const list = filter === 'Featured' ? forNow.filter((a) => a.id !== featured.id)
    : filter === 'Saved' ? ARTICLES.filter((a) => saved.has(a.id))
    : ARTICLES.filter((a) => a.tag === filter)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Chip key={f} tone={filter === f ? 'solid' : 'soft'} onClick={() => setFilter(f)}>
            {f}{f === 'Saved' && saved.size ? ` (${saved.size})` : ''}
          </Chip>
        ))}
      </div>

      {filter === 'Featured' && (
        <section className="card flex flex-col overflow-hidden !p-0 sm:flex-row">
          <Cover article={featured} className="h-52 w-full sm:h-auto sm:w-64" />
          <div className="flex-1 p-6">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-brand">{featured.tag} · {featured.minutes} min read · picked for trimester {g.trimester}</p>
            <h2 className="mb-2 font-serif text-[24px] italic leading-snug text-ink">{featured.title}</h2>
            <p className="mb-4 max-w-lg text-[12.5px] leading-relaxed text-muted">{featured.summary}</p>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => setParams({ a: featured.id })} className="btn-primary !py-2.5 text-xs">Read article</button>
              <button type="button" onClick={() => toggleSave(featured.id)} className="flex items-center gap-1 text-[11px] font-semibold text-brand-deep hover:underline">
                <IconBookmark width={12} height={12} fill={saved.has(featured.id) ? 'currentColor' : 'none'} />
                {saved.has(featured.id) ? 'Saved' : 'Save for later'}
              </button>
            </div>
          </div>
        </section>
      )}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-serif text-[18px] italic text-ink">
            {filter === 'Featured' ? 'Explore Health Articles' : filter === 'Saved' ? 'Saved for later' : filter}
          </h3>
          {filter !== 'Featured' && (
            <button type="button" onClick={() => setFilter('Featured')} className="text-[11px] font-semibold text-brand hover:underline">Back to featured</button>
          )}
        </div>
        {list.length === 0 ? (
          <Empty>{filter === 'Saved' ? 'Tap “Save for later” on any article to keep it here.' : 'No articles here yet.'}</Empty>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((a) => (
              <Card key={a.id} className="flex flex-col overflow-hidden !p-0">
                <button type="button" onClick={() => setParams({ a: a.id })} aria-label={`Read ${a.title}`}>
                  <Cover article={a} className="h-36 w-full" />
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between">
                    <span className="chip">{a.tag}</span>
                    <button type="button" aria-label={saved.has(a.id) ? 'Remove from saved' : 'Save for later'} onClick={() => toggleSave(a.id)} className="text-brand">
                      <IconBookmark width={15} height={15} fill={saved.has(a.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <p className="mb-1 mt-2.5 text-[13.5px] font-semibold leading-snug text-ink">{a.title}</p>
                  <p className="mb-3 text-[11px] leading-relaxed text-muted">{a.summary}</p>
                  <button type="button" onClick={() => setParams({ a: a.id })} className="mt-auto flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline">
                    Read more · {a.minutes} min <IconChevronR width={12} height={12} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!open} title={open?.title ?? ''} onClose={() => { params.delete('a'); setParams(params, { replace: true }) }} wide>
        {open && (
          <article>
            <Cover article={open} className="-mx-6 mb-5 h-40" />
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-widest text-brand">{open.tag} · {open.minutes} min read</p>
            <div className="space-y-3.5">
              {open.body.map((p, i) => <p key={i} className="text-[13.5px] leading-relaxed text-ink/90">{p}</p>)}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-blush pt-4">
              <Disclaimer className="max-w-sm" />
              <button type="button" onClick={() => toggleSave(open.id)} className="btn-ghost shrink-0 !py-2 text-xs">
                <IconBookmark width={13} height={13} fill={saved.has(open.id) ? 'currentColor' : 'none'} />
                {saved.has(open.id) ? 'Saved' : 'Save'}
              </button>
            </div>
          </article>
        )}
      </Modal>
    </div>
  )
}
