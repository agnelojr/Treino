import { useSyncExternalStore } from 'react'
import type { Cardio, Dia, Ficha, Item, Lado, Programa, State } from './types'
import { hoje, MESES, uid } from './util'

/* ------------------------------------------------------------------ estado */
const LS = 'treinoCal.v1'
let state: State = { series: [], dias: [], programas: [], cardio: [], ativo: '', sync: 'conectando' }
const subs = new Set<() => void>()
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; subs.forEach(f => f()); if (!db) lsSave() }
export const getState = () => state
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => sel(state))
}

/* ------------------------------------------------------- armazenamento */
type Col = 'series' | 'dias' | 'programas' | 'cardio'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any = null
let base = ''
function lsSave() {
  try { const { sync: _s, ...rest } = state; void _s; localStorage.setItem(LS, JSON.stringify(rest)) } catch { /* sem espaço */ }
}
async function put(col: Col, obj: { id: string }) { if (db) await db.doc(`${base}/lists/${col}/${obj.id}`).set(obj) }
async function del(col: Col, id: string) { if (db) await db.doc(`${base}/lists/${col}/${id}`).delete() }
async function saveAtivo() { if (db) await db.doc(`${base}/config`).set({ ativo: state.ativo }) }
const salvar = (p: Promise<unknown>) => p.catch(() => set({ sync: 'erro' }))

export function novoProg(f?: { A?: Item[]; B?: Item[] } | null, nome?: string): Programa {
  const d = new Date()
  return { id: uid(), nome: nome || `Ficha de ${MESES[d.getMonth()]} ${d.getFullYear()}`, inicio: hoje(),
    A: (f?.A || []).map(x => ({ ...x })), B: (f?.B || []).map(x => ({ ...x })) }
}
const copiaProg = (v: Programa): Programa => ({ ...v, A: (v.A || []).map(x => ({ ...x })), B: (v.B || []).map(x => ({ ...x })) })

function lsLoad() {
  try {
    const o = JSON.parse(localStorage.getItem(LS) || 'null')
    if (!o) return
    let programas: Programa[] = (o.programas || []).map(copiaProg)
    if (!programas.length && o.fichas && ((o.fichas.A || []).length || (o.fichas.B || []).length)) programas = [novoProg(o.fichas)]
    state = { ...state, series: o.series || [], dias: o.dias || [], cardio: o.cardio || [], programas, ativo: o.ativo || '' }
  } catch { /* nada salvo */ }
}

export async function iniciar() {
  lsLoad(); subs.forEach(f => f())
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const claude = (window as any).claude
  if (!claude?.use) { set({ sync: 'local' }); return }
  const timer = setTimeout(() => { if (!db) set({ sync: 'local' }) }, 10000)
  try {
    const [d, u] = await Promise.all([claude.use('db'), claude.use('user')])
    if (!d || !u) { clearTimeout(timer); set({ sync: 'local' }); return }
    const b = 'data/users/' + (await u.id())
    const [s1, s2, s3, s4, s5, s6] = await Promise.all([
      d.collection(b + '/lists/series').get(), d.collection(b + '/lists/dias').get(), d.doc(b + '/fichas').get(),
      d.collection(b + '/lists/programas').get(), d.doc(b + '/config').get(), d.collection(b + '/lists/cardio').get()])
    clearTimeout(timer)
    const local = { series: state.series, dias: state.dias, cardio: state.cardio, programas: state.programas.filter(p => p.A.length || p.B.length) }
    db = d; base = b
    // dados do db chegam congelados: sempre copiar
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const docs = (s: any) => s.docs.map((x: any) => x.data())
    const next: State = {
      ...state,
      series: docs(s1).map((x: object) => ({ ...x })),
      dias: docs(s2).map((x: Dia) => ({ ...x, cargas: { ...(x.cargas || {}) } })),
      programas: docs(s4).map(copiaProg),
      cardio: docs(s6).map((x: object) => ({ ...x })),
      ativo: s5.exists && s5.data().ativo ? s5.data().ativo : state.ativo,
      sync: 'conta',
    }
    const fresh = !(s4.metadata && s4.metadata.fromCache)
    if (fresh && !next.programas.length && s3.exists) {
      const f = s3.data()
      if ((f.A || []).length || (f.B || []).length) { const p = novoProg(f); next.programas.push(p); next.ativo = p.id; await put('programas', p); state = next; await saveAtivo() }
    }
    const snaps = { series: s1, dias: s2, programas: s4, cardio: s6 }
    for (const k of ['series', 'dias', 'programas', 'cardio'] as Col[]) {
      if (snaps[k].metadata?.fromCache) continue
      const arr = next[k] as { id: string }[]
      const have = new Set(arr.map(x => x.id))
      for (const it of local[k] as { id: string }[]) if (!have.has(it.id)) { arr.push(it); try { await put(k, it) } catch { /* tenta depois */ } }
    }
    state = next; subs.forEach(f => f())
  } catch { clearTimeout(timer); set({ sync: 'erro' }) }
}

/* ------------------------------------------------------------ consultas */
export const progDe = (id?: string) => state.programas.find(p => p.id === id)
export function atual(): Programa {
  let p = progDe(state.ativo) || [...state.programas].sort((a, b) => (a.inicio < b.inicio ? 1 : -1))[0]
  if (!p) { p = novoProg(); state = { ...state, programas: [...state.programas, p], ativo: p.id } }
  else if (state.ativo !== p.id) state = { ...state, ativo: p.id }
  return p
}
export const regDo = (d: string) => state.dias.find(x => x.date === d)
export const treinou = (f?: string) => f === 'A' || f === 'B'
export const progDoDia = (d: string) => progDe(regDo(d)?.prog) || atual()

/** Carga mais recente antes do dia d: dias anteriores, séries antigas ou a carga inicial da ficha. */
export function cargaAntes(nome: string, d: string, item?: Item): number | '' {
  const k = nome.toLowerCase(); let best: number | null = null; let bd = ''
  for (const r of state.dias) if (r.date < d && r.cargas && r.cargas[nome] != null && r.date > bd) { bd = r.date; best = r.cargas[nome] }
  for (const s of state.series) if (s.date < d && s.ex.toLowerCase() === k && s.date > bd) {
    bd = s.date; best = Math.max(...state.series.filter(x => x.date === s.date && x.ex.toLowerCase() === k).map(x => x.kg))
  }
  if (best != null) return best
  return item && item.kg != null && item.kg !== '' ? item.kg : ''
}
export const cargaDia = (r: Dia | undefined, x: Item, d: string) =>
  r?.cargas && r.cargas[x.nome] != null ? r.cargas[x.nome] : cargaAntes(x.nome, d, x)

export function nomesExercicios(): string[] {
  const s = new Set<string>()
  state.programas.forEach(p => [...p.A, ...p.B].forEach(f => s.add(f.nome)))
  state.series.forEach(x => s.add(x.ex))
  return [...s]
}
export function nomesEvolucao(): string[] {
  const u = new Set<string>(state.series.map(x => x.ex))
  state.dias.forEach(r => Object.keys(r.cargas || {}).forEach(k => u.add(k)))
  const A = atual(); const ord = [...A.A, ...A.B].map(x => x.nome)
  const all = [...u]
  return [...ord.filter(x => u.has(x)), ...all.filter(x => !ord.includes(x)).sort((a, b) => a.localeCompare(b))]
}
export function serieEvolucao(ex: string): { date: string; kg: number }[] {
  const m = new Map<string, number>()
  for (const s of state.series) if (s.ex === ex) { const v = m.get(s.date); if (v == null || s.kg > v) m.set(s.date, s.kg) }
  for (const r of state.dias) if (r.cargas && r.cargas[ex] != null) m.set(r.date, +r.cargas[ex])
  return [...m].map(([date, kg]) => ({ date, kg })).sort((a, b) => (a.date < b.date ? -1 : 1))
}

/* --------------------------------------------------------------- ações */
const trocaDia = (old: Dia | undefined, o: Dia | null) => {
  const dias = state.dias.filter(x => x !== old && (!o || x.date !== o.date))
  set({ dias: o ? [...dias, o] : dias })
}
export function marcar(d: string, f: Ficha | '') {
  const velho = regDo(d)
  if (!f) { trocaDia(velho, null); return salvar(del('dias', d)) }
  let o: Dia
  if (f === 'C' || f === 'N') o = { id: d, date: d, ficha: f, salvo: Date.now() }
  else {
    const prog = velho?.prog && progDe(velho.prog) && d < hoje() ? velho.prog : atual().id
    const P = progDe(prog) || atual(); const cargas: Record<string, number> = {}
    for (const x of P[f]) { const v = velho?.cargas?.[x.nome] ?? cargaAntes(x.nome, d, x); if (v !== '') cargas[x.nome] = v }
    o = { id: d, date: d, ficha: f, prog, cargas }
    if (velho?.semCardio) o.semCardio = true
  }
  trocaDia(velho, o); return salvar(put('dias', o))
}
export function mudaCarga(d: string, nome: string, v: number | '') {
  const old = regDo(d); if (!old) return
  const o: Dia = { ...old, cargas: { ...(old.cargas || {}) } }
  if (v === '') delete o.cargas![nome]; else o.cargas![nome] = v
  trocaDia(old, o); return salvar(put('dias', o))
}
export function salvarDia(d: string) {
  const old = regDo(d); if (!old) return
  const P = progDoDia(d); const cargas = { ...(old.cargas || {}) }
  if (treinou(old.ficha)) for (const x of P[old.ficha as Lado] || []) { const v = cargaDia(old, x, d); if (v !== '') cargas[x.nome] = v }
  const o = { ...old, cargas, salvo: Date.now() }
  trocaDia(old, o); return salvar(put('dias', o))
}
export function setSemCardio(d: string, nao: boolean) {
  const old = regDo(d); if (!old) return
  const o: Dia = { ...old }; if (nao) o.semCardio = true; else delete o.semCardio
  trocaDia(old, o); return salvar(put('dias', o))
}
export function addCardio(c: Omit<Cardio, 'id' | 'ts'>) {
  const o: Cardio = { ...c, id: uid(), ts: Date.now() }
  set({ cardio: [...state.cardio, o] }); return salvar(put('cardio', o))
}
export function delCardio(id: string) { set({ cardio: state.cardio.filter(c => c.id !== id) }); return salvar(del('cardio', id)) }

export function salvarPrograma(p: Programa, novo: boolean) {
  const vazia = state.programas.find(x => x.id === state.ativo && !x.A.length && !x.B.length && x.id !== p.id)
  let programas = state.programas.some(x => x.id === p.id) ? state.programas.map(x => (x.id === p.id ? p : x)) : [...state.programas, p]
  let ativo = state.ativo
  if (novo) { ativo = p.id; if (vazia) programas = programas.filter(x => x !== vazia) }
  set({ programas, ativo })
  return salvar((async () => { await put('programas', p); if (novo) await saveAtivo(); if (vazia) await del('programas', vazia.id) })())
}
export function usarPrograma(id: string) { set({ ativo: id }); return salvar(saveAtivo()) }
export function apagarPrograma(id: string) { set({ programas: state.programas.filter(p => p.id !== id) }); return salvar(del('programas', id)) }

/* -------------------------------------------------------------- backup */
export const exportar = () =>
  JSON.stringify({ app: 'meu-treino', v: 1, series: state.series, dias: state.dias, programas: state.programas, cardio: state.cardio, ativo: state.ativo })
export async function importar(txt: string): Promise<number> {
  const o = JSON.parse(txt)
  if (!o || o.app !== 'meu-treino') throw new Error('formato')
  let novos = 0
  const next = { ...state, series: [...state.series], dias: [...state.dias], programas: [...state.programas], cardio: [...state.cardio] }
  for (const k of ['programas', 'dias', 'cardio', 'series'] as Col[]) {
    const arr = next[k] as { id: string }[]
    for (const it of Array.isArray(o[k]) ? o[k] : []) {
      if (!it || typeof it.id !== 'string') continue
      const i = arr.findIndex(x => x.id === it.id)
      if (i >= 0) arr[i] = it; else { arr.push(it); novos++ }
      await put(k, it)
    }
  }
  if (o.ativo && next.programas.some(p => p.id === o.ativo)) next.ativo = o.ativo
  set(next); await saveAtivo()
  return novos
}
