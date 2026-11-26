import { useEffect, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api'
import { Card, Stat } from '../components/Card'
import PageHeader from '../components/PageHeader'
import { moeda, moedaCurta } from '../format'
import type { SimulacaoInput, SimulacaoResultado } from '../types'

const campo = 'w-full rounded-lg border border-line bg-ink px-3 py-2 text-sm text-white outline-none focus:border-brand'

export default function Simulador({ valorInicial }: { valorInicial?: number }) {
  const valor = valorInicial ?? 600000
  const [dados, setDados] = useState<SimulacaoInput>({
    valor_imovel: valor,
    entrada: Math.round(valor * 0.2),
    taxa_anual_pct: 11.5,
    prazo_meses: 360,
    itbi_pct: 3,
    cartorio_pct: 1.5,
  })
  const [res, setRes] = useState<SimulacaoResultado | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    const t = setTimeout(() => {
      api
        .simular(dados)
        .then((r) => {
          setRes(r)
          setErro('')
        })
        .catch((e) => setErro(e.message))
    }, 250)
    return () => clearTimeout(t)
  }, [dados])

  const set = (campo: keyof SimulacaoInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDados((d) => ({ ...d, [campo]: Number(e.target.value) }))

  const grafico = res?.sac.evolucao.map((p, idx) => ({ ano: Math.ceil(p.mes / 12), sac: p.parcela, price: res.price.evolucao[idx]?.parcela }))

  return (
    <>
      <PageHeader title="Simulador financeiro" subtitle="Financiamento, entrada, parcelas e custos estimados" />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Dados">
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Valor do imóvel (R$)</span>
              <input className={campo} type="number" value={dados.valor_imovel} onChange={set('valor_imovel')} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Entrada (R$) {res && `· ${res.entrada_pct}%`}</span>
              <input className={campo} type="number" value={dados.entrada} onChange={set('entrada')} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Juros ao ano (%)</span>
              <input className={campo} type="number" step="0.1" value={dados.taxa_anual_pct} onChange={set('taxa_anual_pct')} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-slate-400">Prazo: {dados.prazo_meses / 12} anos</span>
              <input className="w-full accent-brand" type="range" min={60} max={420} step={12} value={dados.prazo_meses} onChange={set('prazo_meses')} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="mb-1 block text-xs text-slate-400">ITBI (%)</span>
                <input className={campo} type="number" step="0.1" value={dados.itbi_pct} onChange={set('itbi_pct')} />
              </label>
              <label>
                <span className="mb-1 block text-xs text-slate-400">Cartório (%)</span>
                <input className={campo} type="number" step="0.1" value={dados.cartorio_pct} onChange={set('cartorio_pct')} />
              </label>
            </div>
            {erro && <p className="text-sm text-red-400">{erro}</p>}
          </div>
        </Card>

        <div className="space-y-6 xl:col-span-2">
          {res && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat label="Valor financiado" value={moedaCurta(res.valor_financiado)} />
                <Stat label="Dinheiro na mão" value={moedaCurta(res.dinheiro_na_mao)} hint={`Entrada + ITBI + cartório (${moeda(res.custos_compra.total)})`} />
                <Stat label="Renda mínima (SAC)" value={moeda(res.renda_minima_sac)} hint="1ª parcela até 30% da renda" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {(['sac', 'price'] as const).map((t) => (
                  <Card key={t} title={t === 'sac' ? 'SAC (parcelas decrescentes)' : 'Price (parcelas fixas)'}>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <dt className="text-slate-400">1ª parcela</dt>
                      <dd className="text-right font-semibold text-white">{moeda(res[t].primeira_parcela)}</dd>
                      <dt className="text-slate-400">Última parcela</dt>
                      <dd className="text-right text-slate-200">{moeda(res[t].ultima_parcela)}</dd>
                      <dt className="text-slate-400">Total de juros</dt>
                      <dd className="text-right text-slate-200">{moeda(res[t].total_juros)}</dd>
                      <dt className="text-slate-400">Total pago</dt>
                      <dd className="text-right text-slate-200">{moeda(res[t].total_pago)}</dd>
                    </dl>
                  </Card>
                ))}
              </div>
              <Card title="Parcela ao longo do tempo">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={grafico}>
                    <CartesianGrid stroke="#1e2a44" />
                    <XAxis dataKey="ano" stroke="#64748b" fontSize={12} tickFormatter={(a) => `${a}º ano`} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={moedaCurta} width={80} />
                    <Tooltip
                      contentStyle={{ background: '#111a2e', border: '1px solid #1e2a44', borderRadius: 8 }}
                      formatter={(v) => moeda(Number(v))}
                      labelFormatter={(a) => `${a}º ano`}
                    />
                    <Legend />
                    <Line dataKey="sac" name="SAC" stroke="#22c55e" strokeWidth={2} dot={false} />
                    <Line dataKey="price" name="Price" stroke="#f59e0b" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
                <p className="mt-3 text-xs text-slate-500">Valores estimados. Não incluem seguros obrigatórios nem taxas do banco.</p>
              </Card>
            </>
          )}
        </div>
      </div>
    </>
  )
}
