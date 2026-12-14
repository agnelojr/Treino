export const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const hoje = () => iso()
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDias = (s: string, k: number) => { const d = parse(s); d.setDate(d.getDate() + k); return iso(d) }
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export const SEM_CURTO = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
export const ddmm = (s: string) => { const [, m, d] = s.split('-'); return `${d}/${m}` }
export const nomeDia = (s: string) => { const d = parse(s); return `${d.getDate()} de ${MESES[d.getMonth()]}` }
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
export const num = (v: unknown) => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : 0 }
export const kg = (v: number | '' | null | undefined) => (v === '' || v == null ? '–' : String(+(+v).toFixed(2)).replace('.', ','))
export const alvo = (x: { series?: number; reps?: number; alvo?: string }) =>
  x.series || x.reps ? `${x.series || '?'}×${x.reps || '?'}` : x.alvo || ''
export const dur = (m: number) => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? pad(m % 60) : ''}` : `${m} min` }
export const ritmo = (min: number, km: number) => {
  if (!(km > 0 && min > 0)) return ''
  const p = min / km; let mm = Math.floor(p); let ss = Math.round((p - mm) * 60); if (ss === 60) { mm++; ss = 0 }
  return `${mm}:${pad(ss)}/km · ${(km / (min / 60)).toFixed(1).replace('.', ',')} km/h`
}
