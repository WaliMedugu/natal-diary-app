import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Bookmark } from 'lucide-react'
import { Disclaimer, Empty, Modal } from '../../components/ui'
import { PageHeader } from '../../components/shell'
import { useUser } from '../../lib/store'
import { usePregnancy } from '../../lib/hooks'
import { ARTICLES, FOR_YOU_ORDER, articleById, type Article, type ArticleImage, type ArticleTag } from '../../lib/content'
import food from '../../assets/article-food.jpg'
import movements from '../../assets/article-movements.jpg'
import checklist from '../../assets/article-checklist.jpg'
import feeding from '../../assets/article-feeding.jpg'

const IMAGES: Record<ArticleImage, string> = { food, movements, checklist, feeding }
const CATEGORIES: ('For you' | ArticleTag)[] = ['For you', 'Pregnancy', 'Nutrition', 'Labour & birth', 'Newborn care', 'Mental wellbeing']

function ArticleCard({ a, onOpen }: { a: Article; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex flex-col gap-4 rounded-[18px] bg-white px-6 py-3.5 text-left transition hover:shadow-md">
      <span className="flex flex-col gap-[11px]">
        <span className="text-[10px] font-semibold uppercase leading-[1.45] text-[#B72B61]">{a.tag}</span>
        <span className="font-serif text-[22px] leading-[1.45] text-ink">{a.title.replace('\n', ' ')}</span>
        <span className="text-[13px] leading-[1.45] text-muted">{a.summary}</span>
        <img src={IMAGES[a.image]} alt="" loading="lazy" className="aspect-[3/2] w-full rounded-[18px] object-cover" />
      </span>
      <span className="flex items-center gap-2">
        <span className="flex-1 text-[10px] leading-[1.45] text-[#99818D]">{a.source}</span>
        <span className="flex items-center gap-1 text-[12px] text-brand-deep">Read <ArrowUpRight size={12} /></span>
      </span>
    </button>
  )
}

export default function Articles() {
  const { data, update } = useUser()
  const g = usePregnancy()
  const [params, setParams] = useSearchParams()
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('For you')
  const [all, setAll] = useState(false)

  const open = params.get('a') ? articleById(params.get('a')!) : undefined
  const openArticle = (id: string) => setParams({ a: id })
  const saved = data.savedArticles.includes(open?.id ?? '')
  const toggleSave = (id: string) =>
    update((d) => ({ ...d, savedArticles: d.savedArticles.includes(id) ? d.savedArticles.filter((x) => x !== id) : [...d.savedArticles, id] }))

  const pool = useMemo(
    () => {
      if (cat !== 'For you') return ARTICLES.filter((a) => a.tag === cat)
      const rank = (id: string) => { const i = FOR_YOU_ORDER.indexOf(id); return i < 0 ? 99 : i }
      return ARTICLES.filter((a) => a.trimesters.includes(g.trimester)).sort((a, b) => rank(a.id) - rank(b.id))
    },
    [cat, g.trimester],
  )
  const featured = pool[0]
  const rest = all ? ARTICLES.filter((a) => a.id !== featured?.id) : pool.slice(1, 4)

  return (
    <>
      <PageHeader title="Articles" subtitle="Reliable information for every chapter of motherhood." search={{ placeholder: 'Search Health Articles', scope: 'articles' }} />

      <section className="mt-6 flex flex-col gap-6">
        <div className="flex flex-wrap gap-2.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => { setCat(c); setAll(false) }}
              className={`h-[37px] rounded-[10px] px-3.5 text-[12px] transition ${cat === c ? 'bg-brand text-white' : 'bg-white text-muted hover:text-brand'}`}
            >
              {c}
            </button>
          ))}
        </div>

        {featured ? (
          <button type="button" onClick={() => openArticle(featured.id)} className="flex flex-col items-center gap-7 rounded-[20px] bg-white p-5 text-left transition hover:shadow-md md:flex-row">
            <img src={IMAGES[featured.image]} alt="" className="h-[226px] w-full shrink-0 rounded-[14px] object-cover md:w-[410px]" />
            <span className="flex flex-1 flex-col gap-3">
              <span className="text-[10px] font-semibold uppercase leading-[1.45] text-[#B72B61]">Featured · {featured.tag}</span>
              <span className="whitespace-pre-line font-serif text-[26px] leading-[1.45] text-ink lg:text-[28px]">{featured.title}</span>
              <span className="text-[13px] leading-[1.45] text-muted">{featured.summary}</span>
              <span className="text-[11px] leading-[1.45] text-[#99818D]">{featured.source}&nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;{featured.minutes} min read</span>
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-brand-deep">Read article <ArrowRight size={13} /></span>
            </span>
          </button>
        ) : (
          <Empty>No articles in this category yet.</Empty>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <h3 className="flex-1 font-serif text-[23px] leading-[1.45] text-ink">{all ? 'All health articles' : 'Explore Health Articles'}</h3>
            <button type="button" onClick={() => setAll((v) => !v)} className="flex items-center gap-1 text-[12px] text-brand-deep hover:underline">
              {all ? 'Show fewer' : 'Browse all'} <ArrowRight size={12} />
            </button>
          </div>
          {rest.length === 0
            ? <Empty>More articles for this chapter are on the way.</Empty>
            : <div className="grid gap-[18px] md:grid-cols-2 xl:grid-cols-3">{rest.map((a) => <ArticleCard key={a.id} a={a} onOpen={() => openArticle(a.id)} />)}</div>}
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl bg-[#F0F3EE] px-5 py-[18px] text-[11px] leading-[1.45] sm:flex-row">
          <span className="font-medium text-[#52634F]">Informed by trusted health sources</span>
          <span className="text-[#6F7B6B]">NHS · WHO&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Guidance supports, never replaces, your care team.</span>
        </div>
      </section>

      <Modal open={!!open} title={open?.title.replace('\n', ' ') ?? ''} onClose={() => { params.delete('a'); setParams(params, { replace: true }) }} wide>
        {open && (
          <article>
            <img src={IMAGES[open.image]} alt="" className="mb-5 h-56 w-full rounded-[14px] object-cover" />
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-wide text-[#B72B61]">{open.tag} · {open.minutes} min read · {open.source}</p>
            <div className="space-y-3.5">
              {open.body.map((p, i) => <p key={i} className="text-[14px] leading-relaxed text-ink">{p}</p>)}
            </div>
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-edge pt-4">
              <Disclaimer className="max-w-sm" />
              <button type="button" onClick={() => toggleSave(open.id)} className="app-btn-ghost !h-9 shrink-0">
                <Bookmark size={13} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save for later'}
              </button>
            </div>
          </article>
        )}
      </Modal>
    </>
  )
}
