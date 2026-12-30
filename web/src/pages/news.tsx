import { useState } from 'react'
import { L } from '../lib/i18n.ts'
import { NEWS, freshNews, sawNews } from '../lib/news.ts'
import { go } from '../lib/router.ts'
import { Btn, Item, Page, Sheet } from '../ui/kit.tsx'

const List = ({ items, onGo }: { items: [string, string, string?][], onGo: (to: string) => void }) => <div className="list">{items.map(([t, s, to]) => <Item key={t} title={t} sub={s} {...(to ? { onClick: () => onGo(to), chevron: true } : {})} />)}</div>
/** Shown once after an update. */
export function NewsSheet() {
  const [l, setL] = useState(freshNews), close = () => { sawNews(); setL([]) }
  if (!l.length) return null
  return <Sheet title={L('Du nouveau', 'What’s new')} onClose={close}>{l.map(x => <div key={x.n} className="stack"><h3>{x.title()}</h3><List items={x.items()} onGo={to => { close(); go(to) }} /></div>)}<Btn k="p" wide onClick={close}>{L('C’est noté', 'Got it')}</Btn></Sheet>
}
export const NewsPage = () => <Page title={L('Nouveautés', 'What’s new')} parent="/settings">{NEWS.map(x => <div key={x.n} className="stack"><h2 className="sec">{x.title()}</h2><List items={x.items()} onGo={go} /></div>)}</Page>
