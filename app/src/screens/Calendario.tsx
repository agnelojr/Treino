import { useState } from 'react'
import { Button, Card, Icon, LargeTitle, Row, Section, Segmented, Sheet, cx } from '../ui/kit'
import { atual, cargaAntes, cargaDia, marcar, progDoDia, regDo, treinou, useStore } from '../lib/store'
import type { Ficha, Lado } from '../lib/types'
import { MESES, cap, dur, hoje, kg, nomeDia, pad } from '../lib/util'
import { COR, CardioLista } from './Hoje'

const OPC: { v: Ficha; label: string }[] = [{ v: 'A', label: 'A' }, { v: 'B', label: 'B' }, { v: 'C', label: 'Cardio' }, { v: 'N', label: 'Folga' }]

function DiaSheet({ d, onClose, abrir }: { d: string; onClose: () => void; abrir: (d: string) => void }) {
  useStore(s => s.dias); useStore(s => s.cardio)
  const r = regDo(d); const f = (r?.ficha || '') as Ficha | ''
  const P = treinou(f) ? progDoDia(d) : null
  return (
    <Sheet open onClose={onClose} title={cap(nomeDia(d))}>
      <Segmented value={f} options={OPC} colors={COR} onChange={v => d <= hoje() && marcar(d, v === f ? '' : v)} />
      {P && (
        <>
          <p className="text-[13px] text-label2 px-1 mt-4 mb-2">{P.nome}{r?.salvo ? ' · treino salvo' : ''}</p>
          <Card>
            {P[f as Lado].map(x => {
              const v = cargaDia(r, x, d); const a = cargaAntes(x.nome, d, x); const df = v !== '' && a !== '' ? +v - +a : 0
              return (
                <Row key={x.nome}>
                  <span className="flex-1 font-semibold">{x.nome}</span>
                  {df !== 0 && <span className={cx('text-[12px] font-bold px-2 py-0.5 rounded-full', df > 0 ? 'bg-ok/15 text-[#1F9D45]' : 'bg-black/5 text-label2')}>{df > 0 ? '+' : '−'}{kg(Math.abs(df))}</span>}
                  <span className="font-extrabold text-[18px] tnum">{kg(v)} <small className="text-label2 font-semibold text-[12px]">kg</small></span>
                </Row>
              )
            })}
            {!P[f as Lado].length && <p className="p-4 text-label2 text-[14px]">Ficha sem exercícios.</p>}
          </Card>
        </>
      )}
      {f === 'N' && <p className="text-[15px] text-label2 px-1 mt-4">Dia de descanso.</p>}
      {!f && <p className="text-[15px] text-label2 px-1 mt-4">Nada marcado neste dia.</p>}
      <div className="mt-4"><Card><CardioLista dia={d} /></Card></div>
      {d <= hoje() && <Button variant="dark" className="w-full mt-5" onClick={() => abrir(d)}>Abrir este dia para editar</Button>}
    </Sheet>
  )
}

export function Calendario({ abrirDia }: { abrirDia: (d: string) => void }) {
  const dias = useStore(s => s.dias); const cardio = useStore(s => s.cardio); useStore(s => s.programas)
  const [vm, setVm] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const [sel, setSel] = useState('')
  const y = vm.getFullYear(), m = vm.getMonth(), pre = `${y}-${pad(m + 1)}-`
  const ini = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(), h = hoje()
  const doMes = dias.filter(x => x.date.startsWith(pre))
  const nA = doMes.filter(x => x.ficha === 'A').length, nB = doMes.filter(x => x.ficha === 'B').length, nC = doMes.filter(x => x.ficha === 'C').length, nN = doMes.filter(x => x.ficha === 'N').length
  const kc = cardio.filter(c => c.date.startsWith(pre)); const km = kc.reduce((a, c) => a + (+c.km || 0), 0); const mn = kc.reduce((a, c) => a + (+c.min || 0), 0)
  const ult = dias.filter(x => x.date <= h && treinou(x.ficha)).sort((a, b) => (a.date < b.date ? 1 : -1))[0]
  const fichaDe = (d: string) => dias.find(x => x.date === d)?.ficha
  const comK = new Set(cardio.map(c => c.date))
  return (
    <div>
      <LargeTitle title="Calendário" sub={`${nA + nB + nC} treinos em ${MESES[m]}`} />
      <Section>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <button aria-label="Mês anterior" onClick={() => setVm(new Date(y, m - 1, 1))} className="w-9 h-9 rounded-full grid place-items-center active:bg-black/5">{Icon.chevL('w-5 h-5')}</button>
            <span className="text-[17px] font-bold">{cap(MESES[m])} {y}</span>
            <button aria-label="Próximo mês" onClick={() => setVm(new Date(y, m + 1, 1))} className="w-9 h-9 rounded-full grid place-items-center active:bg-black/5">{Icon.chevR('w-5 h-5')}</button>
          </div>
          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => <span key={i} className="text-[12px] font-semibold text-label2 pb-1">{d}</span>)}
            {Array.from({ length: ini }, (_, i) => <span key={'e' + i} />)}
            {Array.from({ length: nd }, (_, i) => {
              const d = pre + pad(i + 1); const f = fichaDe(d); const hj = d === h
              const bg = f === 'A' || f === 'B' || f === 'C' ? COR[f] : f === 'N' ? '#FFFFFF' : 'transparent'
              return (
                <button key={d} onClick={() => setSel(d)} aria-label={nomeDia(d) + (f ? ` · ${f === 'N' ? 'folga' : f === 'C' ? 'cardio' : 'Treino ' + f}` : '')}
                  className="flex flex-col items-center justify-center h-12">
                  <span className={cx('w-10 h-10 rounded-full grid place-items-center text-[16px] font-semibold tnum transition-transform active:scale-90',
                    f && f !== 'N' ? 'text-white' : f === 'N' ? 'text-ink ring-1 ring-[#C7C7CC]' : d > h ? 'text-[#C7C7CC]' : 'text-ink', hj && !f && 'ring-2 ring-a text-a')}
                    style={{ background: bg }}>{i + 1}</span>
                  <i className={cx('w-1 h-1 rounded-full mt-0.5', comK.has(d) && f !== 'C' ? 'bg-c' : 'bg-transparent')} />
                </button>
              )
            })}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-[12px] text-label2 font-medium">
            {[['#FF3B30', 'Treino A'], ['#0A84FF', 'Treino B'], ['#FF9F0A', 'Cardio'], ['#FFFFFF', 'Folga']].map(([c, t]) => <span key={t} className="inline-flex items-center gap-1.5"><i className={cx('w-2.5 h-2.5 rounded-full', t === 'Folga' && 'ring-1 ring-[#C7C7CC]')} style={{ background: c }} />{t}</span>)}
          </div>
        </Card>
      </Section>
      <Section title="Resumo do mês">
        <div className="grid grid-cols-2 gap-3">
          {[
            { n: nA + nB, t: 'dias de musculação', c: '#1C1C1E' },
            { n: nN, t: nN === 1 ? 'dia de folga' : 'dias de folga', c: '#8E8E93' },
            { n: nA, t: 'Treino A', c: '#FF3B30' },
            { n: nB, t: 'Treino B', c: '#0A84FF' },
            { n: kc.length ? kg(+km.toFixed(1)) : 0, t: kc.length ? `km de cardio · ${dur(mn)}` : 'km de cardio', c: '#FF9F0A', w: true },
          ].map(x => (
            <Card key={x.t} className={cx('p-4', x.w && 'col-span-2')}>
              <span className="block font-display text-[34px] font-extrabold tnum leading-none" style={{ color: x.c }}>{x.n}</span>
              <span className="block text-[13px] text-label2 font-medium mt-1.5">{x.t}</span>
            </Card>
          ))}
        </div>
        {ult && (
          <Card className="p-4 mt-3 flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl grid place-items-center text-white font-extrabold" style={{ background: COR[ult.ficha === 'A' ? 'B' : 'A'] }}>{ult.ficha === 'A' ? 'B' : 'A'}</span>
            <span className="text-[15px]"><b>Próximo: Treino {ult.ficha === 'A' ? 'B' : 'A'}</b><span className="block text-label2 text-[13px]">Último foi o {ult.ficha} em {nomeDia(ult.date)} · {atual().nome}</span></span>
          </Card>
        )}
      </Section>
      {sel && <DiaSheet d={sel} onClose={() => setSel('')} abrir={d => { setSel(''); abrirDia(d) }} />}
    </div>
  )
}
