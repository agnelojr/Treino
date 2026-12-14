import { useEffect, useRef, useState } from 'react'
import { Card, Chip, Icon, LargeTitle, Section, cx } from '../ui/kit'
import { nomesEvolucao, serieEvolucao, useStore } from '../lib/store'
import { MESES, ddmm, dur, hoje, kg } from '../lib/util'

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null); const [w, setW] = useState(320)
  useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect() }, [])
  return [ref, w] as const
}

function Grafico({ pts }: { pts: { date: string; kg: number }[] }) {
  const [ref, W] = useWidth<HTMLDivElement>(); const H = 190, L = 34, R = 10, T = 14, B = 26
  if (pts.length < 2) return <div ref={ref} className="h-24 grid place-items-center text-[14px] text-label2">O gráfico aparece a partir do segundo dia.</div>
  const ys = pts.map(p => p.kg); let lo = Math.min(...ys), hi = Math.max(...ys); if (lo === hi) { lo -= 5; hi += 5 }
  const pd = (hi - lo) * 0.2; lo = Math.max(0, lo - pd); hi += pd
  const x = (i: number) => L + (i * (W - L - R)) / (pts.length - 1), y = (v: number) => T + ((hi - v) * (H - T - B)) / (hi - lo)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.kg).toFixed(1)}`).join(' ')
  const area = `${line} L${x(pts.length - 1)} ${H - B} L${x(0)} ${H - B} Z`
  const step = Math.ceil(pts.length / Math.max(2, Math.floor((W - L - R) / 54)))
  return (
    <div ref={ref}>
      <svg width={W} height={H} role="img" aria-label="Gráfico da carga por dia">
        <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FF3B30" stopOpacity=".28" /><stop offset="1" stopColor="#FF3B30" stopOpacity="0" /></linearGradient></defs>
        {[lo, (lo + hi) / 2, hi].map((v, i) => <g key={i}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E5E5EA" strokeDasharray="3 4" /><text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#8E8E93">{Math.round(v)}</text></g>)}
        <path d={area} fill="url(#g)" />
        <path d={line} fill="none" stroke="#FF3B30" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => <circle key={p.date} cx={x(i)} cy={y(p.kg)} r={i === pts.length - 1 ? 5.5 : 3.5} fill={i === pts.length - 1 ? '#FF3B30' : '#fff'} stroke="#FF3B30" strokeWidth="2.5" />)}
        {pts.map((p, i) => (i % step === 0 || i === pts.length - 1) && <text key={'t' + p.date} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#8E8E93">{ddmm(p.date)}</text>)}
      </svg>
    </div>
  )
}

export function Progresso() {
  useStore(s => s.dias); useStore(s => s.series); useStore(s => s.programas); const cardio = useStore(s => s.cardio)
  const nomes = nomesEvolucao(); const [sel, setSel] = useState('')
  const ex = nomes.includes(sel) ? sel : nomes[0] || ''
  const pts = ex ? serieEvolucao(ex) : []
  const ult = pts[pts.length - 1]?.kg, pri = pts[0]?.kg, dif = ult != null && pri != null ? ult - pri : 0
  const mes = hoje().slice(0, 8); const kc = cardio.filter(c => c.date.startsWith(mes))
  const ultimos = [...cardio].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.ts - a.ts)).slice(0, 5)
  return (
    <div>
      <LargeTitle title="Progresso" sub="Suas cargas ao longo do tempo" />
      {!nomes.length ? (
        <Section><Card className="p-6 text-center"><span className="w-14 h-14 mx-auto rounded-2xl bg-a/10 text-a grid place-items-center mb-3">{Icon.chart('w-8 h-8')}</span>
          <p className="font-semibold text-[17px]">Ainda sem dados</p><p className="text-label2 text-[15px] mt-1">Quando você marcar treinos, a carga de cada exercício aparece aqui.</p></Card></Section>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 pb-1 mb-4">
            {nomes.map(n => <Chip key={n} on={n === ex} color="#FF3B30" onClick={() => setSel(n)}>{n}</Chip>)}
          </div>
          <Section>
            <Card className="p-5">
              <p className="text-[15px] font-semibold text-label2">{ex}</p>
              <div className="flex items-end gap-3 mt-1 mb-3">
                <span className="font-display text-[52px] leading-none font-extrabold tracking-tight tnum">{kg(ult)}<small className="text-[20px] text-label2 font-bold ml-1">kg</small></span>
                {pts.length > 1 && <span className={cx('mb-2 text-[13px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap', dif > 0 ? 'bg-ok/15 text-[#1F9D45]' : dif < 0 ? 'bg-a/10 text-a' : 'bg-black/5 text-label2')}>{dif > 0 ? '+' : dif < 0 ? '−' : ''}{kg(Math.abs(dif))} kg · {ddmm(pts[0].date)}</span>}
              </div>
              <Grafico pts={pts} />
            </Card>
          </Section>
          <Section title="Histórico">
            <Card>
              {[...pts].reverse().slice(0, 10).map((p, i, a) => {
                const prev = a[i + 1]; const d = prev ? p.kg - prev.kg : 0
                return (
                  <div key={p.date} className="flex items-center px-4 h-12 border-b border-sep last:border-0">
                    <span className="flex-1 text-[15px]">{ddmm(p.date)}</span>
                    {d !== 0 && <span className={cx('text-[12px] font-bold mr-3', d > 0 ? 'text-[#1F9D45]' : 'text-label2')}>{d > 0 ? '▲ +' : '▼ −'}{kg(Math.abs(d))}</span>}
                    <span className="font-bold tnum">{kg(p.kg)} kg</span>
                  </div>
                )
              })}
            </Card>
          </Section>
        </>
      )}
      <Section title="Cardio">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <Card className="p-4"><span className="block font-display text-[30px] font-extrabold text-c tnum leading-none">{kg(+kc.reduce((a, c) => a + (+c.km || 0), 0).toFixed(1))}</span><span className="block text-[13px] text-label2 mt-1.5">km em {MESES[+mes.slice(5, 7) - 1]}</span></Card>
          <Card className="p-4"><span className="block font-display text-[30px] font-extrabold text-c tnum leading-none">{dur(kc.reduce((a, c) => a + (+c.min || 0), 0))}</span><span className="block text-[13px] text-label2 mt-1.5">de cardio no mês</span></Card>
        </div>
        {ultimos.length > 0 && <Card>{ultimos.map(c => (
          <div key={c.id} className="flex items-center px-4 h-12 border-b border-sep last:border-0 text-[15px]">
            <span className="w-14 text-label2 tnum">{ddmm(c.date)}</span><span className="flex-1 font-semibold">{c.tipo}</span>
            <span className="tnum text-label2">{c.km > 0 ? `${kg(c.km)} km · ` : ''}{dur(c.min)}</span>
          </div>))}</Card>}
      </Section>
    </div>
  )
}
