import { useState } from 'react'
import Sidebar, { type PageKey } from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Imoveis from './pages/Imoveis'
import Mercado from './pages/Mercado'
import Oportunidades from './pages/Oportunidades'
import Simulador from './pages/Simulador'

export default function App() {
  const [page, setPage] = useState<PageKey>('dashboard')
  const [valorSimulado, setValorSimulado] = useState<number>()

  function simular(valor: number) {
    setValorSimulado(valor)
    setPage('simulador')
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar current={page} onChange={setPage} />
      <main className="flex-1 overflow-y-auto p-6 md:p-8">
        {page === 'dashboard' && <Dashboard />}
        {page === 'imoveis' && <Imoveis />}
        {page === 'mercado' && <Mercado />}
        {page === 'oportunidades' && <Oportunidades onSimular={simular} />}
        {page === 'simulador' && <Simulador key={valorSimulado} valorInicial={valorSimulado} />}
      </main>
    </div>
  )
}
