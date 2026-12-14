import { useEffect, useRef, type ReactNode } from 'react'

/* Ícones em linha (traço 2px, estilo SF Symbols) */
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
export const Icon = {
  dumbbell: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></svg>,
  list: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><rect x="4.5" y="3.5" width="15" height="17" rx="3" /><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" /></svg>,
  cal: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>,
  chart: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M4 19h16M6 15l4-4 3 3 5-6" /></svg>,
  chevR: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M9 6l6 6-6 6" /></svg>,
  chevL: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M15 6l-6 6 6 6" /></svg>,
  chevD: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M6 9l6 6 6-6" /></svg>,
  plus: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M12 5v14M5 12h14" /></svg>,
  minus: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M5 12h14" /></svg>,
  check: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  x: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  gear: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>,
  play: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><circle cx="12" cy="12" r="9.5" /><path d="M10 8.5v7l6-3.5z" fill="currentColor" stroke="none" /></svg>,
  edit: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg>,
  run: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><circle cx="14.5" cy="4.5" r="1.8" /><path d="M8 21l3-6 3 2v4M6 12l3-3.5 4 .5 2.5 3 3 1M11 15l-1.5-4.5" /></svg>,
  up: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M12 19V5M6 11l6-6 6 6" /></svg>,
  down: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M12 5v14M6 13l6 6 6-6" /></svg>,
  trash: (c = '') => <svg viewBox="0 0 24 24" className={c} {...P}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>,
}

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* Título grande (estilo iOS) */
export function LargeTitle({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <header className="safe-t px-5 pt-10 pb-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-[34px] leading-[1.08] font-extrabold tracking-tight">{title}</h1>
        {sub && <p className="text-[15px] font-semibold text-[#636366] mt-1">{sub}</p>}
      </div>
      {right}
    </header>
  )
}

export function Section({ title, right, children, className }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('px-4 mb-6', className)}>
      {(title || right) && (
        <div className="flex items-end justify-between px-1 mb-2">
          <h2 className="text-[20px] font-bold tracking-tight">{title}</h2>
          {right}
        </div>
      )}
      {children}
    </section>
  )
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('bg-white rounded-[22px] shadow-card overflow-hidden', className)}>{children}</div>
)

export function Row({ children, onClick, className, chevron }: { children: ReactNode; onClick?: () => void; className?: string; chevron?: boolean }) {
  const C = onClick ? 'button' : 'div'
  return (
    <C onClick={onClick} className={cx('w-full flex items-center gap-3 px-4 min-h-[58px] text-left relative',
      'after:absolute after:left-4 after:right-0 after:bottom-0 after:h-px after:bg-sep last:after:hidden',
      onClick && 'active:bg-black/[.04] transition-colors', className)}>
      {children}
      {chevron && Icon.chevR('w-4 h-4 text-[#C7C7CC] shrink-0')}
    </C>
  )
}

/* Controle segmentado com "pílula" deslizante */
export function Segmented<T extends string>({ value, options, onChange, colors }: {
  value: T | ''; options: { v: T; label: string }[]; onChange: (v: T) => void; colors?: Partial<Record<T, string>>
}) {
  const i = options.findIndex(o => o.v === value)
  return (
    <div className="relative grid bg-[#E9E9EE] rounded-[14px] p-1" style={{ gridTemplateColumns: `repeat(${options.length},minmax(0,1fr))` }}>
      {i >= 0 && (
        <span className="absolute top-1 bottom-1 rounded-[11px] shadow-[0_2px_8px_rgba(0,0,0,.12)] transition-all duration-300 ease-[cubic-bezier(.2,.9,.3,1)]"
          style={{ left: `calc(4px + ${i} * (100% - 8px) / ${options.length})`, width: `calc((100% - 8px) / ${options.length})`, background: colors?.[value as T] || '#fff' }} />
      )}
      {options.map(o => (
        <button key={o.v} onClick={() => onChange(o.v)} aria-pressed={o.v === value}
          className={cx('relative z-10 h-10 text-[14px] font-semibold rounded-[11px] transition-colors',
            o.v === value ? (colors?.[o.v] ? 'text-white' : 'text-ink') : 'text-[#6C6C70]')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Button({ children, onClick, variant = 'primary', className, disabled }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'tinted' | 'plain' | 'dark' | 'danger'; className?: string; disabled?: boolean
}) {
  const v = {
    primary: 'bg-a text-white shadow-[0_6px_16px_rgba(255,59,48,.28)]',
    dark: 'bg-ink text-white',
    tinted: 'bg-a/10 text-a',
    plain: 'bg-[#E9E9EE] text-ink',
    danger: 'bg-a/10 text-a',
  }[variant]
  return (
    <button disabled={disabled} onClick={onClick}
      className={cx('h-[52px] px-5 rounded-2xl font-semibold text-[16px] active:scale-[.98] transition-transform disabled:opacity-40', v, className)}>
      {children}
    </button>
  )
}

/* Folha que sobe de baixo (bottom sheet) */
export function Sheet({ open, onClose, title, children, left, right, full }: {
  open: boolean; onClose: () => void; title?: string; children: ReactNode; left?: ReactNode; right?: ReactNode; full?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/35 animate-fade" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title}
        className={cx('relative w-full max-w-[560px] bg-bg rounded-t-[28px] animate-up flex flex-col safe-b shadow-float', full ? 'h-[94dvh]' : 'max-h-[90dvh]')}>
        <div className="pt-2 pb-1 flex justify-center"><span className="w-10 h-[5px] rounded-full bg-[#C7C7CC]" /></div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center px-4 h-11">
          <div className="justify-self-start">{left}</div>
          <h3 className="text-[17px] font-semibold text-center truncate">{title}</h3>
          <div className="justify-self-end">{right ?? <button onClick={onClose} aria-label="Fechar" className="w-8 h-8 rounded-full bg-[#E3E3E8] grid place-items-center text-[#6C6C70]">{Icon.x('w-4 h-4')}</button>}</div>
        </div>
        <div className="overflow-y-auto px-4 pb-6 pt-2">{children}</div>
      </div>
    </div>
  )
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="block text-[13px] font-medium text-label2 mb-1.5 px-1">{label}</span>
    {children}
  </label>
)
export const inputCls = 'w-full h-12 px-4 rounded-[14px] bg-white text-[16px] outline-none ring-0 focus:ring-2 focus:ring-a/60 placeholder:text-[#C7C7CC] shadow-card'

export const Chip = ({ on, children, onClick, color = '#1C1C1E' }: { on?: boolean; children: ReactNode; onClick?: () => void; color?: string }) => (
  <button onClick={onClick} aria-pressed={on}
    className={cx('h-10 px-4 rounded-full text-[15px] font-semibold whitespace-nowrap transition-colors', on ? 'text-white' : 'bg-white text-ink shadow-card')}
    style={on ? { background: color } : undefined}>{children}</button>
)

export const Empty = ({ title, text, action }: { title: string; text: string; action?: ReactNode }) => (
  <Card className="p-6 text-center">
    <p className="text-[17px] font-semibold">{title}</p>
    <p className="text-[15px] text-label2 mt-1">{text}</p>
    {action && <div className="mt-4">{action}</div>}
  </Card>
)
