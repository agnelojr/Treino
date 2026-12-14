import { useState } from 'react'
import { Button, Card, Sheet } from '../ui/kit'
import { exportar, importar, useStore } from '../lib/store'

const SYNC = { conta: 'Salvo na sua conta do Claude', local: 'Salvo neste celular', conectando: 'Conectando…', erro: 'Erro ao salvar. Tente de novo.' }

export function Ajustes({ onClose }: { onClose: () => void }) {
  const sync = useStore(s => s.sync); const [txt, setTxt] = useState(''); const [msg, setMsg] = useState('')
  const copiar = async () => {
    const t = exportar()
    try { await navigator.clipboard.writeText(t); setMsg('Backup copiado. Agora cole no outro app, em "Colar backup".') }
    catch { setTxt(t); setMsg('Não consegui copiar sozinho. O texto está na caixa abaixo: selecione tudo e copie.') }
  }
  const imp = async () => {
    try { const n = await importar(txt.trim()); setTxt(''); setMsg(`Backup importado (${n} itens novos).`) }
    catch { setMsg('Esse texto não é um backup deste app.') }
  }
  return (
    <Sheet open onClose={onClose} title="Ajustes">
      <Card className="p-4 mb-4 flex items-center gap-3">
        <i className={`w-2.5 h-2.5 rounded-full ${sync === 'erro' ? 'bg-a' : sync === 'conectando' ? 'bg-c' : 'bg-ok'}`} />
        <span className="font-semibold">{SYNC[sync]}</span>
      </Card>
      <h3 className="text-[20px] font-bold px-1 mb-1">Backup</h3>
      <p className="text-[14px] text-label2 px-1 mb-3">Leve seus treinos de um lugar para outro (por exemplo, do Claude para o app na tela de início). Copie aqui e cole no outro.</p>
      <Button variant="dark" className="w-full mb-3" onClick={copiar}>Copiar backup</Button>
      <textarea value={txt} onChange={e => setTxt(e.target.value)} rows={3} placeholder="Cole aqui o backup copiado do outro app"
        className="w-full p-3.5 rounded-[14px] bg-white shadow-card outline-none focus:ring-2 focus:ring-a/60 text-[15px]" />
      <Button variant="plain" className="w-full mt-2" disabled={!txt.trim()} onClick={imp}>Colar backup</Button>
      {msg && <p className="text-[14px] text-label2 px-1 mt-3">{msg}</p>}
      <p className="text-center text-[12px] text-[#C7C7CC] mt-6">Meu treino 2.0</p>
    </Sheet>
  )
}
