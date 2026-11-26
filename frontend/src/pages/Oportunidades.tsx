import { useEffect, useState } from 'react'
import { api } from '../api'
import { Card } from '../components/Card'
import MapaImoveis from '../components/MapaImoveis'
import PageHeader from '../components/PageHeader'
import { moeda, numero } from '../format'
import type { Oportunidade } from '../types'

const cor = (desconto: number) => (desconto >= 25 ? '#ef4444' : desconto >= 18 ? '#f59e0b' : '#22c55e')

export default function Oportunidades({ onSimular }: { onSimular: (valor: number) => void }) {
  const [desconto, setDesconto] = useState(12)
  const [lista, setLista] = useState<Oportunidade[]>([])

  useEffect(() => {
    const t = setTimeout(() => api.oportunidades(desconto).then(setLista), 200)
    return () => clearTimeout(t)
  }, [desconto])

  return (
    <>
      <PageHeader title="Detector de oportunidades" subtitle="Imóveis anunciados abaixo da mediana de comparáveis do mesmo bairro, tipo e tamanho" />

      <Card className="mb-6">
        <label className="flex flex-wrap items-center gap-4 text-sm">
          <span className="text-slate-400">Desconto mínimo</span>
          <input type="range" min={5} max={35} value={desconto} onChange={(e) => setDesconto(Number(e.target.value))} className="w-56 accent-brand" />
          <span className="font-semibold text-white">{desconto}%</span>
          <span className="ml-auto text-slate-400">{lista.length} oportunidades</span>
        </label>
      </Card>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3" title="Mapa">
          <MapaImoveis
            pontos={lista.map((o) => ({ imovel: o.imovel, cor: cor(o.desconto_pct), detalhe: `${numero(o.desconto_pct)}% abaixo dos comparáveis` }))}
          />
          <div className="mt-3 flex gap-4 text-xs text-slate-400">
            <span><span className="text-brand">●</span> até 18%</span>
            <span><span className="text-accent">●</span> 18% a 25%</span>
            <span><span className="text-red-500">●</span> 25% ou mais</span>
          </div>
        </Card>

        <div className="space-y-3 xl:col-span-2 xl:max-h-[540px] xl:overflow-y-auto">
          {lista.map((o) => (
            <div key={o.imovel_id} className="rounded-xl border border-line bg-panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-white">{o.imovel.titulo}</p>
                  <p className="text-xs text-slate-500">
                    {numero(o.imovel.area_m2)} m² · {o.comparaveis} comparáveis
                  </p>
                </div>
                <span className="rounded-md px-2 py-1 text-xs font-bold" style={{ background: `${cor(o.desconto_pct)}22`, color: cor(o.desconto_pct) }}>
                  -{numero(o.desconto_pct)}%
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Anunciado</p>
                  <p className="font-semibold text-white">{moeda(o.imovel.preco)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Preço justo estimado</p>
                  <p className="font-semibold text-slate-300">{moeda(o.preco_justo_estimado)}</p>
                </div>
              </div>
              <button onClick={() => onSimular(o.imovel.preco)} className="mt-3 text-xs font-semibold text-brand hover:underline">
                Simular financiamento →
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
