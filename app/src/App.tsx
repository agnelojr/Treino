import { useEffect, useState, type ReactNode } from 'react'
import { Icon, cx } from './ui/kit'
import { Hoje } from './screens/Hoje'
import { Fichas } from './screens/Fichas'
import { Calendario } from './screens/Calendario'
import { Progresso } from './screens/Progresso'
import { Ajustes } from './screens/Ajustes'
import { hoje } from './lib/util'

type Tab = 'hoje' | 'fichas' | 'calendario' | 'progresso'
const TABS: { id: Tab; label: string; icon: (c: string) => ReactNode }[] = [
  { id: 'hoje', label: 'Hoje', icon: Icon.dumbbell },
  { id: 'fichas', label: 'Fichas', icon: Icon.list },
  { id: 'calendario', label: 'Calendário', icon: Icon.cal },
  { id: 'progresso', label: 'Progresso', icon: Icon.chart },
]
const fromHash = (): Tab => { const h = location.hash.slice(1); return (TABS.some(t => t.id === h) ? h : 'hoje') as Tab }

export default function App() {
  const [tab, setTab] = useState<Tab>(fromHash)
  const [dia, setDia] = useState(hoje())
  const [ajustes, setAjustes] = useState(false)
  useEffect(() => { const f = () => setTab(fromHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const ir = (t: Tab) => { setTab(t); history.replaceState(null, '', '#' + t); scrollTo({ top: 0 }) }
  return (
    <div className="min-h-dvh max-w-[560px] mx-auto pb-[110px]">
      <main key={tab} className="animate-fade">
        {tab === 'hoje' && <Hoje dia={dia} setDia={setDia} irFichas={() => ir('fichas')} abrirAjustes={() => setAjustes(true)} />}
        {tab === 'fichas' && <Fichas />}
        {tab === 'calendario' && <Calendario abrirDia={d => { setDia(d); ir('hoje') }} />}
        {tab === 'progresso' && <Progresso />}
      </main>
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/85 backdrop-blur-xl border-t border-black/[.06] safe-b">
        <div className="max-w-[560px] mx-auto grid grid-cols-4 h-[58px]">
          {TABS.map(t => (
            <button key={t.id} onClick={() => ir(t.id)} aria-current={tab === t.id ? 'page' : undefined}
              className={cx('flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors', tab === t.id ? 'text-a' : 'text-[#999]')}>
              {t.icon('w-[26px] h-[26px]')}{t.label}
            </button>
          ))}
        </div>
      </nav>
      {ajustes && <Ajustes onClose={() => setAjustes(false)} />}
    </div>
  )
}
