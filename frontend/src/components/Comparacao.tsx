import { moeda, numero } from '../format'
import type { Imovel } from '../types'

const linhas: { label: string; valor: (i: Imovel) => string; melhor?: 'min' | 'max'; num?: (i: Imovel) => number }[] = [
  { label: 'Bairro', valor: (i) => i.bairro },
  { label: 'Tipo', valor: (i) => i.tipo },
  { label: 'Preço', valor: (i) => moeda(i.preco), melhor: 'min', num: (i) => i.preco },
  { label: 'Área', valor: (i) => `${numero(i.area_m2)} m²`, melhor: 'max', num: (i) => i.area_m2 },
  { label: 'R$/m²', valor: (i) => moeda(i.preco_m2), melhor: 'min', num: (i) => i.preco_m2 },
  { label: 'Quartos', valor: (i) => String(i.quartos), melhor: 'max', num: (i) => i.quartos },
  { label: 'Vagas', valor: (i) => String(i.vagas), melhor: 'max', num: (i) => i.vagas },
  { label: 'Custo mensal (cond. + IPTU)', valor: (i) => moeda(i.condominio + i.iptu), melhor: 'min', num: (i) => i.condominio + i.iptu },
]

export default function Comparacao({ imoveis, onFechar }: { imoveis: Imovel[]; onFechar: () => void }) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-xl border border-line bg-panel p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Comparação</h2>
          <button onClick={onFechar} className="text-sm text-slate-400 hover:text-white">
            Fechar
          </button>
        </div>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="py-2 pr-3" />
              {imoveis.map((i) => (
                <th key={i.id} className="py-2 pr-3 font-semibold text-white">
                  {i.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => {
              const nums = l.num ? imoveis.map(l.num) : []
              const alvo = l.melhor === 'min' ? Math.min(...nums) : Math.max(...nums)
              return (
                <tr key={l.label} className="border-b border-line/60">
                  <td className="py-3 pr-3 text-slate-400">{l.label}</td>
                  {imoveis.map((i) => (
                    <td key={i.id} className={`py-3 pr-3 ${l.num && l.num(i) === alvo ? 'font-semibold text-brand' : 'text-slate-200'}`}>
                      {l.valor(i)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
