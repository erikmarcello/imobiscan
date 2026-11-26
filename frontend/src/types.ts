export type Imovel = {
  id: number
  titulo: string
  bairro: string
  tipo: string
  area_m2: number
  quartos: number
  vagas: number
  preco: number
  condominio: number
  iptu: number
  lat: number | null
  lng: number | null
  anunciado_em: string
  descricao: string
  preco_m2: number
}

export type ImovelInput = Omit<Imovel, 'id' | 'preco_m2' | 'anunciado_em'> & { anunciado_em?: string }

export const TIPOS = ['Apartamento', 'Casa', 'Cobertura', 'Sala comercial']

export type Resumo = {
  total: number
  preco_medio: number
  preco_m2_medio: number
  area_media: number
  bairros: number
}

export type BairroStats = {
  bairro: string
  quantidade: number
  preco_medio: number
  preco_m2_medio: number
  preco_m2_mediano: number
  preco_m2_min: number
  preco_m2_max: number
}

export type Tendencia = {
  serie: { mes: string; preco_m2_indice: number; anuncios: number }[]
  variacao_pct: number
}

export type Oportunidade = {
  imovel_id: number
  comparaveis: number
  comparaveis_ids: number[]
  mediana_m2_comparaveis: number
  preco_justo_estimado: number
  desconto_pct: number
  economia_estimada: number
  imovel: Imovel
}

export type SimulacaoInput = {
  valor_imovel: number
  entrada: number
  taxa_anual_pct: number
  prazo_meses: number
  itbi_pct: number
  cartorio_pct: number
}

export type TabelaResumo = {
  primeira_parcela: number
  ultima_parcela: number
  total_pago: number
  total_juros: number
  evolucao: { mes: number; parcela: number; saldo: number }[]
}

export type SimulacaoResultado = {
  valor_financiado: number
  entrada_pct: number
  taxa_mensal_pct: number
  custos_compra: { itbi: number; cartorio: number; total: number }
  dinheiro_na_mao: number
  renda_minima_sac: number
  price: TabelaResumo
  sac: TabelaResumo
}
