export type Ficha = 'A' | 'B' | 'C' | 'N'
export type Lado = 'A' | 'B'
export interface Item { nome: string; series?: number; reps?: number; kg?: number | ''; alvo?: string }
export interface Programa { id: string; nome: string; inicio: string; A: Item[]; B: Item[] }
export interface Dia { id: string; date: string; ficha: Ficha | ''; prog?: string; cargas?: Record<string, number>; salvo?: number; semCardio?: boolean }
export interface Cardio { id: string; ts: number; date: string; tipo: string; min: number; km: number }
export interface Serie { id: string; ts: number; date: string; ex: string; kg: number; reps: number }
export type Sync = 'conectando' | 'conta' | 'local' | 'erro'
export interface State { series: Serie[]; dias: Dia[]; programas: Programa[]; cardio: Cardio[]; ativo: string; sync: Sync }
