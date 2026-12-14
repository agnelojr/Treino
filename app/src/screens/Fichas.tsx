import { useRef, useState } from 'react'
import { Button, Card, Field, Icon, LargeTitle, Row, Section, Sheet, cx, inputCls } from '../ui/kit'
import { apagarPrograma, atual, nomesExercicios, novoProg, salvarPrograma, usarPrograma, useStore } from '../lib/store'
import type { Item, Lado, Programa } from '../lib/types'
import { alvo, ddmm, kg, num } from '../lib/util'

const yt = (n: string) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`como fazer ${n} academia execução`)
const COR = { A: '#FF3B30', B: '#0A84FF' }
const Tag = ({ l }: { l: Lado }) => <span className="inline-grid place-items-center w-6 h-6 rounded-[7px] text-white text-[13px] font-extrabold" style={{ background: COR[l] }}>{l}</span>

function ItemSheet({ item, onSave, onClose, onRemove, onMove }: {
  item: Item | null; onSave: (x: Item) => void; onClose: () => void; onRemove?: () => void; onMove?: (d: -1 | 1) => void
}) {
  const [nome, setNome] = useState(item?.nome || ''); const [s, setS] = useState(item?.series ? String(item.series) : '')
  const [r, setR] = useState(item?.reps ? String(item.reps) : ''); const [k, setK] = useState(item?.kg != null && item.kg !== '' ? String(item.kg) : '')
  const sRef = useRef<HTMLInputElement>(null); const rRef = useRef<HTMLInputElement>(null); const kRef = useRef<HTMLInputElement>(null)
  // Pula sozinho para o próximo campo: séries têm 1 dígito, reps até 2 (ou 1 dígito a partir de 3, ex.: 8)
  const pular = (el: React.RefObject<HTMLInputElement>) => setTimeout(() => { el.current?.focus(); el.current?.select() }, 0)
  const enter = (el: React.RefObject<HTMLInputElement>) => (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); pular(el) } }
  const ok = () => { if (!nome.trim()) return; onSave({ nome: nome.trim(), series: Math.round(num(s)) || 0, reps: Math.round(num(r)) || 0, kg: k.trim() === '' ? '' : num(k) }) }
  return (
    <Sheet open onClose={onClose} title={item ? 'Editar exercício' : 'Novo exercício'}
      right={<button onClick={ok} disabled={!nome.trim()} className="text-a font-semibold text-[17px] disabled:opacity-30">Salvar</button>}>
      <div className="space-y-3">
        <Field label="Exercício"><input className={inputCls} list="ex-sug" value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex.: Supino reto" autoFocus={!item} enterKeyHint="next" onKeyDown={enter(sRef)} /></Field>
        <datalist id="ex-sug">{nomesExercicios().map(n => <option key={n} value={n} />)}</datalist>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Séries"><input ref={sRef} className={inputCls} inputMode="numeric" enterKeyHint="next" value={s} onFocus={e => e.target.select()} onKeyDown={enter(rRef)} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 2); setS(v); if (/^[1-9]$/.test(v)) pular(rRef) }} placeholder="4" /></Field>
          <Field label="Reps"><input ref={rRef} className={inputCls} inputMode="numeric" enterKeyHint="next" value={r} onFocus={e => e.target.select()} onKeyDown={enter(kRef)} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 3); setR(v); if (v.length >= 2 || /^[3-9]$/.test(v)) pular(kRef) }} placeholder="10" /></Field>
          <Field label="Carga inicial"><input ref={kRef} className={inputCls} inputMode="decimal" enterKeyHint="done" onFocus={e => e.target.select()} value={k} onChange={e => setK(e.target.value)} placeholder="20 kg" onKeyDown={e => e.key === 'Enter' && ok()} /></Field>
        </div>
      </div>
      {item && (
        <div className="grid grid-cols-3 gap-2 mt-6">
          <Button variant="plain" onClick={() => onMove?.(-1)} className="!px-2">{Icon.up('w-5 h-5 inline')} Subir</Button>
          <Button variant="plain" onClick={() => onMove?.(1)} className="!px-2">{Icon.down('w-5 h-5 inline')} Descer</Button>
          <Button variant="danger" onClick={onRemove} className="!px-2">Remover</Button>
        </div>
      )}
    </Sheet>
  )
}

function Editor({ prog, novo, onClose }: { prog: Programa; novo: boolean; onClose: () => void }) {
  const [p, setP] = useState<Programa>(() => JSON.parse(JSON.stringify(prog)))
  const [ed, setEd] = useState<{ l: Lado; i: number } | null>(null)
  const upd = (l: Lado, f: (a: Item[]) => Item[]) => setP(o => ({ ...o, [l]: f([...o[l]]) }))
  const salvar = () => { salvarPrograma({ ...p, nome: p.nome.trim() || prog.nome }, novo); onClose() }
  const cur = ed && ed.i >= 0 ? p[ed.l][ed.i] : null
  return (
    <Sheet open full onClose={onClose} title={novo ? 'Nova ficha' : 'Editar ficha'}
      left={<button onClick={onClose} className="text-a text-[17px]">Cancelar</button>}
      right={<button onClick={salvar} className="text-a text-[17px] font-semibold">Concluir</button>}>
      <div className="space-y-3 mb-6">
        <Field label="Nome da ficha"><input className={inputCls} value={p.nome} onChange={e => setP({ ...p, nome: e.target.value })} /></Field>
        <Field label="Começa em"><input type="date" className={inputCls} value={p.inicio} onChange={e => setP({ ...p, inicio: e.target.value || p.inicio })} /></Field>
      </div>
      {(['A', 'B'] as Lado[]).map(l => (
        <div key={l} className="mb-6">
          <div className="flex items-center gap-2 px-1 mb-2"><Tag l={l} /><h3 className="text-[20px] font-bold">Treino {l}</h3><span className="text-label2 text-[15px] ml-auto">{p[l].length}</span></div>
          <Card>
            {p[l].map((x, i) => (
              <Row key={i} onClick={() => setEd({ l, i })} chevron>
                <span className="text-label2 text-[15px] w-5 tnum">{i + 1}</span>
                <span className="flex-1 min-w-0"><span className="block font-semibold truncate">{x.nome}</span>
                  <span className="block text-[13px] text-label2">{[alvo(x), x.kg !== '' && x.kg != null ? `${kg(x.kg)} kg` : ''].filter(Boolean).join(' · ') || 'Sem detalhes'}</span></span>
              </Row>
            ))}
            <Row onClick={() => setEd({ l, i: -1 })}>
              <span className="w-7 h-7 rounded-full text-white grid place-items-center" style={{ background: COR[l] }}>{Icon.plus('w-4 h-4')}</span>
              <span className="font-semibold" style={{ color: COR[l] }}>Adicionar exercício</span>
            </Row>
          </Card>
        </div>
      ))}
      <Button className="w-full" onClick={salvar}>{novo ? 'Concluir ficha' : 'Salvar alterações'}</Button>
      {ed && (
        <ItemSheet key={ed.l + ed.i} item={cur} onClose={() => setEd(null)}
          onSave={x => { upd(ed.l, a => { if (ed.i >= 0) a[ed.i] = x; else a.push(x); return a }); setEd(null) }}
          onRemove={() => { upd(ed.l, a => { a.splice(ed.i, 1); return a }); setEd(null) }}
          onMove={d => { const j = ed.i + d; if (j < 0 || j >= p[ed.l].length) return; upd(ed.l, a => { [a[ed.i], a[j]] = [a[j], a[ed.i]]; return a }); setEd({ l: ed.l, i: j }) }} />
      )}
    </Sheet>
  )
}

export function Fichas() {
  const programas = useStore(s => s.programas); useStore(s => s.ativo)
  const A = atual()
  const [aberto, setAberto] = useState<string>(A.id)
  const [ed, setEd] = useState<{ p: Programa; novo: boolean } | null>(null)
  const [del, setDel] = useState('')
  const lista = [...programas].filter(p => p.A.length || p.B.length).sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : a.id < b.id ? -1 : 1))
  const nova = () => setEd({ p: novoProg(A.A.length || A.B.length ? A : null), novo: true })
  return (
    <div>
      <LargeTitle title="Fichas" sub="Da mais antiga para a mais nova"
        right={<button onClick={nova} aria-label="Nova ficha" className="w-9 h-9 rounded-full bg-a text-white grid place-items-center shadow-[0_6px_16px_rgba(255,59,48,.3)]">{Icon.plus('w-5 h-5')}</button>} />
      <Section>
        {!lista.length && (
          <Card className="p-6 text-center">
            <span className="w-14 h-14 mx-auto rounded-2xl bg-a/10 text-a grid place-items-center mb-3">{Icon.list('w-8 h-8')}</span>
            <p className="text-[17px] font-semibold">Monte sua primeira ficha</p>
            <p className="text-[15px] text-label2 mt-1 mb-4">Coloque os exercícios do Treino A e do Treino B, com séries, repetições e a carga inicial.</p>
            <Button onClick={nova}>Criar ficha</Button>
          </Card>
        )}
        <div className="space-y-3">
          {lista.map(p => {
            const em = p.id === A.id; const op = aberto === p.id
            return (
              <Card key={p.id} className={cx(em && 'ring-2 ring-a/70')}>
                <button onClick={() => setAberto(op ? '' : p.id)} aria-expanded={op} className="w-full flex items-center gap-3 p-4 text-left">
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-bold text-[18px] truncate">{p.nome}</span>
                      {em && <span className="text-[11px] font-bold uppercase bg-a text-white px-2 py-0.5 rounded-full">em uso</span>}
                    </span>
                    <span className="block text-[13px] text-label2 mt-0.5">Desde {ddmm(p.inicio)}/{p.inicio.slice(0, 4)} · A {p.A.length} · B {p.B.length}</span>
                  </span>
                  <span className={cx('text-label2 transition-transform', op && 'rotate-180')}>{Icon.chevD('w-5 h-5')}</span>
                </button>
                {op && (
                  <div className="px-4 pb-4 animate-fade">
                    {(['A', 'B'] as Lado[]).map(l => (
                      <div key={l} className="mb-4">
                        <div className="flex items-center gap-2 mb-2"><Tag l={l} /><span className="font-bold">Treino {l}</span></div>
                        <div className="bg-bg rounded-2xl">
                          {p[l].length ? p[l].map((x, i) => (
                            <div key={i} className="flex items-center gap-2 pl-3.5 pr-1.5 min-h-[50px] border-b border-sep last:border-0">
                              <span className="flex-1 min-w-0 py-2"><span className="block font-semibold text-[15px]">{x.nome}</span>
                                <span className="block text-[13px] text-label2">{[alvo(x), x.kg !== '' && x.kg != null ? `início ${kg(x.kg)} kg` : ''].filter(Boolean).join(' · ')}</span></span>
                              <a href={yt(x.nome)} target="_blank" rel="noopener" aria-label={`Ver vídeos de como fazer ${x.nome}`} title="Ver vídeos de como fazer" className="w-9 h-9 grid place-items-center text-label2">{Icon.play('w-5 h-5')}</a>
                            </div>
                          )) : <p className="text-[14px] text-label2 p-3.5">Sem exercícios.</p>}
                        </div>
                      </div>
                    ))}
                    <div className="grid grid-cols-2 gap-2">
                      {!em && <Button onClick={() => usarPrograma(p.id)} className="!h-11 !text-[15px]">Usar esta ficha</Button>}
                      <Button variant="plain" onClick={() => setEd({ p, novo: false })} className={cx('!h-11 !text-[15px]', em && 'col-span-2')}>{Icon.edit('w-4 h-4 inline mr-1 -mt-0.5')}Editar</Button>
                    </div>
                    {!em && <button onClick={() => { if (del === p.id) { apagarPrograma(p.id); setDel('') } else setDel(p.id) }} className="w-full text-center text-a text-[14px] font-semibold mt-3 h-9">{del === p.id ? 'Toque de novo para apagar' : 'Apagar esta ficha'}</button>}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </Section>
      {ed && <Editor prog={ed.p} novo={ed.novo} onClose={() => { if (ed.novo) setAberto(ed.p.id); setEd(null) }} />}
    </div>
  )
}
