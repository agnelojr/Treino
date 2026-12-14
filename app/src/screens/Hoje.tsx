import { useMemo, useState } from 'react'
import { Button, Card, Chip, Empty, Field, Icon, LargeTitle, Row, Section, Segmented, Sheet, cx, inputCls } from '../ui/kit'
import { addCardio, cargaAntes, cargaDia, delCardio, marcar, mudaCarga, progDoDia, regDo, salvarDia, setSemCardio, treinou, useStore } from '../lib/store'
import type { Ficha, Item, Lado } from '../lib/types'
import { MESES, SEM, SEM_CURTO, addDias, alvo, cap, ddmm, dur, hoje, kg, nomeDia, num, pad, parse, ritmo } from '../lib/util'

export const COR: Record<Ficha, string> = { A: '#FF3B30', B: '#0A84FF', C: '#FF9F0A', N: '#1C1C1E' }
const OPC: { v: Ficha; label: string }[] = [{ v: 'A', label: 'Treino A' }, { v: 'B', label: 'Treino B' }, { v: 'C', label: 'Cardio' }, { v: 'N', label: 'Folga' }]

function WeekStrip({ dia, setDia }: { dia: string; setDia: (d: string) => void }) {
  const dias = useStore(s => s.dias); const cardio = useStore(s => s.cardio)
  const d0 = parse(dia); const seg = addDias(dia, -((d0.getDay() + 6) % 7))
  const semana = Array.from({ length: 7 }, (_, i) => addDias(seg, i)); const h = hoje()
  const f = (d: string) => dias.find(x => x.date === d)?.ficha
  const fim = parse(semana[6]); const ini = parse(semana[0])
  const rot = ini.getMonth() === fim.getMonth() ? `${cap(MESES[ini.getMonth()])} ${ini.getFullYear()}` : `${cap(MESES[ini.getMonth()]).slice(0, 3)} – ${cap(MESES[fim.getMonth()]).slice(0, 3)} ${fim.getFullYear()}`
  return (
    <div className="px-4 mb-5">
      <div className="flex items-center justify-between px-1 mb-2">
        <span className="text-[15px] font-semibold">{rot}</span>
        <div className="flex gap-1">
          <button aria-label="Semana anterior" onClick={() => setDia(addDias(dia, -7))} className="w-9 h-9 rounded-full grid place-items-center active:bg-black/5">{Icon.chevL('w-5 h-5')}</button>
          <button aria-label="Próxima semana" disabled={semana[6] >= h} onClick={() => { const n = addDias(dia, 7); setDia(n > h ? h : n) }} className="w-9 h-9 rounded-full grid place-items-center active:bg-black/5 disabled:opacity-25">{Icon.chevR('w-5 h-5')}</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {semana.map(d => {
          const ff = f(d); const sel = d === dia; const fut = d > h; const k = cardio.some(c => c.date === d)
          return (
            <button key={d} disabled={fut} onClick={() => setDia(d)} aria-pressed={sel} aria-label={nomeDia(d)}
              className={cx('flex flex-col items-center gap-1 py-2 rounded-[16px] transition-colors disabled:opacity-30', sel ? 'bg-ink text-white shadow-float' : 'bg-white shadow-card')}>
              <span className={cx('text-[11px] font-semibold', sel ? 'text-white/70' : 'text-label2')}>{SEM_CURTO[parse(d).getDay()]}</span>
              <span className={cx('text-[17px] font-bold tnum', d === h && !sel && 'text-a')}>{parse(d).getDate()}</span>
              <span className="flex gap-0.5 h-1.5">
                {ff && <i className="w-1.5 h-1.5 rounded-full" style={{ background: ff === 'N' ? '#C7C7CC' : COR[ff as Ficha] }} />}
                {k && ff !== 'C' && <i className="w-1.5 h-1.5 rounded-full bg-c" />}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function CargaSheet({ dia, item, onClose }: { dia: string; item: Item | null; onClose: () => void }) {
  useStore(s => s.dias)
  const r = regDo(dia)
  const atualV = item ? cargaDia(r, item, dia) : ''
  const [v, setV] = useState<string>(atualV === '' ? '' : String(atualV))
  if (!item) return null
  const ant = cargaAntes(item.nome, dia, item)
  const step = (d: number) => setV(s => String(Math.max(0, +(num(s) + d).toFixed(2))))
  const ok = () => { mudaCarga(dia, item.nome, v.trim() === '' ? '' : num(v)); onClose() }
  return (
    <Sheet open onClose={onClose} title={item.nome}>
      <p className="text-center text-label2 text-[15px] -mt-1 mb-4">{alvo(item) && `${alvo(item)} · `}{ant !== '' ? `antes: ${kg(ant)} kg` : 'primeira vez'}</p>
      <div className="flex items-baseline justify-center gap-1 mb-5">
        <input aria-label="Carga em kg" inputMode="decimal" value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && ok()}
          className="w-[190px] text-center bg-transparent outline-none font-display text-[64px] font-extrabold tracking-tight tnum" placeholder="0" autoFocus />
        <span className="text-[22px] font-semibold text-label2">kg</span>
      </div>
      <div className="grid grid-cols-4 gap-2 mb-5">
        {[-5, -2.5, 2.5, 5].map(d => (
          <button key={d} onClick={() => step(d)} className="h-14 rounded-2xl bg-white shadow-card text-[17px] font-bold active:scale-95 transition-transform tnum">
            {d > 0 ? '+' : '−'}{kg(Math.abs(d))}
          </button>
        ))}
      </div>
      <Button className="w-full" onClick={ok}>Salvar carga</Button>
    </Sheet>
  )
}

const TIPOS = ['Caminhada', 'Corrida', 'Bicicleta', 'Esteira', 'Elíptico']
type KForm = { tipo: string; outro: string; min: string; km: string }
const K0: KForm = { tipo: 'Caminhada', outro: '', min: '', km: '' }
function CardioForm({ v, set }: { v: KForm; set: (v: KForm) => void }) {
  const r = ritmo(num(v.min), num(v.km))
  return (
    <Card className="p-4">
      <div className="flex flex-wrap gap-2 mb-4">
        {TIPOS.map(t => <Chip key={t} on={v.tipo === t} color="#FF9F0A" onClick={() => set({ ...v, tipo: t })}>{t}</Chip>)}
        <Chip on={!v.tipo} color="#FF9F0A" onClick={() => set({ ...v, tipo: '' })}>Outro</Chip>
      </div>
      {!v.tipo && <div className="mb-3"><Field label="Qual?"><input className={inputCls} value={v.outro} onChange={e => set({ ...v, outro: e.target.value })} placeholder="Ex.: escada, natação" /></Field></div>}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tempo (min)"><input className={inputCls} inputMode="numeric" value={v.min} onChange={e => set({ ...v, min: e.target.value })} placeholder="30" /></Field>
        <Field label="Distância (km)"><input className={inputCls} inputMode="decimal" value={v.km} onChange={e => set({ ...v, km: e.target.value })} placeholder="3,5" /></Field>
      </div>
      {r && <p className="text-[14px] text-label2 px-1 mt-3">Ritmo {r}</p>}
    </Card>
  )
}

export function CardioLista({ dia, apagar }: { dia: string; apagar?: boolean }) {
  const lista = useStore(s => s.cardio).filter(c => c.date === dia).sort((a, b) => a.ts - b.ts)
  if (!lista.length) return null
  return (
    <>{lista.map(c => (
      <Row key={c.id}>
        <span className="w-9 h-9 rounded-full bg-c/15 text-c grid place-items-center shrink-0">{Icon.run('w-5 h-5')}</span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-[16px]">{c.tipo}</span>
          <span className="block text-[13px] text-label2">{ritmo(c.min, c.km) || dur(c.min)}</span>
        </span>
        <span className="text-right">
          {c.km > 0 && <span className="block font-bold text-[17px] tnum">{kg(c.km)} <small className="text-label2 font-semibold">km</small></span>}
          <span className="block text-[13px] text-label2 tnum">{dur(c.min)}</span>
        </span>
        {apagar && <button aria-label="Apagar cardio" onClick={() => delCardio(c.id)} className="w-8 h-8 -mr-1 grid place-items-center text-[#C7C7CC]">{Icon.x('w-4 h-4')}</button>}
      </Row>
    ))}</>
  )
}

export function Hoje({ dia, setDia, irFichas, abrirAjustes }: { dia: string; setDia: (d: string) => void; irFichas: () => void; abrirAjustes: () => void }) {
  useStore(s => s.dias); useStore(s => s.programas); const cardioAll = useStore(s => s.cardio)
  const r = regDo(dia); const f = (r?.ficha || '') as Ficha | ''
  const [ed, setEd] = useState<Item | null>(null); const [kMais, setKMais] = useState(''); const [kSim, setKSim] = useState(''); const [kf, setKf] = useState<KForm>(K0)
  const h = hoje(); const ehHoje = dia === h
  const P = treinou(f) ? progDoDia(dia) : null
  const lista = P ? P[f as Lado] : []
  const temCardio = cardioAll.some(c => c.date === dia)
  const mudou = useMemo(() => lista.filter(x => { const a = cargaAntes(x.nome, dia, x); const v = cargaDia(r, x, dia); return a !== '' && v !== '' && v !== a }).length, [lista, r, dia])
  const salvo = r?.salvo ? new Date(r.salvo) : null
  const cardioSim = temCardio || f === 'C' || kSim === dia
  const cardioNao = !temCardio && !!r?.semCardio
  const salvar = () => {
    if (cardioSim && num(kf.min)) { addCardio({ date: dia, tipo: kf.tipo || kf.outro.trim() || 'Cardio', min: num(kf.min), km: num(kf.km) }); setKf({ ...K0, tipo: kf.tipo }); setKMais('') }
    salvarDia(dia)
  }

  return (
    <div>
      <LargeTitle title={ehHoje ? 'Hoje' : cap(nomeDia(dia))} sub={cap(SEM[parse(dia).getDay()]) + (ehHoje ? `, ${nomeDia(dia)}` : '')}
        right={<div className="flex gap-2">
          {!ehHoje && <button onClick={() => setDia(h)} className="h-9 px-3.5 rounded-full bg-white shadow-card text-[15px] font-semibold text-a">Hoje</button>}
          <button onClick={abrirAjustes} aria-label="Ajustes e backup" className="w-9 h-9 rounded-full bg-white shadow-card grid place-items-center text-label2">{Icon.gear('w-5 h-5')}</button>
        </div>} />
      <WeekStrip dia={dia} setDia={setDia} />

      <Section title={ehHoje ? 'O que você fez hoje?' : 'O que você fez?'}>
        <Segmented value={f} options={OPC} colors={COR} onChange={v => marcar(dia, v === f ? '' : v)} />
        <p className="text-[13px] text-label2 px-1 mt-2">{f ? 'Marcado no calendário. Toque de novo para desmarcar.' : 'Escolher já marca o dia no calendário.'}</p>
      </Section>

      {P && (
        <Section>
          <div className="rounded-[24px] p-5 text-white mb-3 shadow-float relative overflow-hidden"
            style={{ background: f === 'A' ? 'linear-gradient(135deg,#FF3B30,#FF6A3D)' : 'linear-gradient(135deg,#0A84FF,#3FA2FF)' }}>
            <div className="absolute -right-6 -bottom-8 opacity-15">{Icon.dumbbell('w-40 h-40')}</div>
            <p className="text-[13px] font-semibold opacity-85">{P.nome}</p>
            <p className="font-display text-[30px] font-extrabold tracking-tight leading-tight">Treino {f}</p>
            <div className="flex gap-2 mt-3 text-[13px] font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-white/20">{lista.length} {lista.length === 1 ? "exercício" : "exercícios"}</span>
              {mudou > 0 && <span className="px-2.5 py-1 rounded-full bg-white/20">{mudou} com carga nova</span>}
              {salvo && <span className="px-2.5 py-1 rounded-full bg-white text-ink inline-flex items-center gap-1">{Icon.check('w-3.5 h-3.5 text-ok')}Salvo</span>}
            </div>
          </div>
          {lista.length ? (
            <>
              <Card>
                {lista.map(x => {
                  const v = cargaDia(r, x, dia); const a = cargaAntes(x.nome, dia, x); const d = v !== '' && a !== '' ? +v - +a : 0
                  return (
                    <Row key={x.nome} onClick={() => setEd(x)} chevron>
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold text-[16px] truncate">{x.nome}</span>
                        <span className="block text-[13px] text-label2">{alvo(x) || 'Toque para ajustar'}</span>
                      </span>
                      {d !== 0 && <span className={cx('text-[12px] font-bold px-2 py-0.5 rounded-full tnum', d > 0 ? 'bg-ok/15 text-[#1F9D45]' : 'bg-black/5 text-label2')}>{d > 0 ? '+' : '−'}{kg(Math.abs(d))}</span>}
                      <span className="font-display font-extrabold text-[22px] tnum">{kg(v)}<small className="text-[13px] text-label2 font-semibold ml-0.5">kg</small></span>
                    </Row>
                  )
                })}
              </Card>
            </>
          ) : (
            <Empty title={`Treino ${f} sem exercícios`} text={`Monte o Treino ${f} da "${P.nome}" na aba Fichas.`} action={<Button variant="dark" onClick={irFichas}>Ir para Fichas</Button>} />
          )}
        </Section>
      )}

      {(treinou(f) || f === 'C') && (
        <Section title="Cardio">
          {f !== 'C' && (
            <div className="mb-3">
              <Segmented value={cardioSim ? 'sim' : cardioNao ? 'nao' : ''} options={[{ v: 'sim', label: 'Fiz cardio' }, { v: 'nao', label: 'Não fiz cardio' }]}
                colors={{ sim: '#FF9F0A', nao: '#1C1C1E' }}
                onChange={v => { if (v === 'sim') { setKSim(dia); if (r?.semCardio) setSemCardio(dia, false); } else if (!temCardio) { setKSim(''); setSemCardio(dia, true) } }} />
            </div>
          )}
          {cardioSim && (
            <div className="space-y-3">
              {temCardio && <Card><CardioLista dia={dia} apagar /></Card>}
              {temCardio && kMais !== dia
                ? <Card><Row onClick={() => setKMais(dia)}>
                    <span className="w-9 h-9 rounded-full bg-c text-white grid place-items-center shrink-0">{Icon.plus('w-5 h-5')}</span>
                    <span className="font-semibold text-c text-[16px]">Adicionar outro cardio</span>
                  </Row></Card>
                : <CardioForm v={kf} set={setKf} />}
            </div>
          )}
          {cardioNao && <p className="text-[14px] text-label2 px-1">Sem cardio {ehHoje ? 'hoje' : 'neste dia'}.</p>}
        </Section>
      )}


      {f === 'N' && (
        <Section>
          <Card className="p-6 text-center">
            <p className="text-[40px] leading-none mb-2" aria-hidden>·</p>
            <p className="text-[17px] font-semibold">Dia de descanso</p>
            <p className="text-[15px] text-label2 mt-1">Recuperar também é treino. Marcado no calendário.</p>
          </Card>
        </Section>
      )}

      {f && (f === 'C' || f === 'N' || lista.length > 0) && (
        <Section>
          <Button className="w-full" variant={salvo && !num(kf.min) ? 'tinted' : 'primary'} disabled={f === 'C' && !temCardio && !num(kf.min)} onClick={salvar}>
            {salvo && !num(kf.min) ? `Salvo às ${pad(salvo.getHours())}:${pad(salvo.getMinutes())} · Salvar de novo`
              : `Salvar ${f === 'N' ? 'folga' : f === 'C' ? 'cardio' : 'treino'} de ${ehHoje ? 'hoje' : ddmm(dia)}`}
          </Button>
        </Section>
      )}

      {!f && (
        <Section>
          <Card className="p-5 flex items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-a/10 text-a grid place-items-center shrink-0">{Icon.dumbbell('w-7 h-7')}</span>
            <span><span className="block font-semibold">Nada marcado {ehHoje ? 'hoje' : 'neste dia'}</span><span className="block text-[14px] text-label2">Escolha acima o treino que você fez.</span></span>
          </Card>
        </Section>
      )}

      {ed && <CargaSheet key={ed.nome + dia} dia={dia} item={ed} onClose={() => setEd(null)} />}
    </div>
  )
}
