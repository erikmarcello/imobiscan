# ImobiScan

Plataforma de inteligência imobiliária: analisa o mercado, ajuda a encontrar oportunidades de compra, compara imóveis e apresenta dados para clientes.


## Stack

- **Front-end:** React + TypeScript + Tailwind CSS (Vite), gráficos com Recharts e mapas com Leaflet
- **Back-end:** Python + FastAPI + SQLAlchemy (SQLite em dev, pronto para PostgreSQL via `DATABASE_URL`)

## Rodando localmente

```bash
# API
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload

# Front-end (outro terminal)
cd frontend
npm install
npm run dev
```

Abra http://localhost:5173.

### Testes

```bash
cd backend
pip install pytest httpx
python -m pytest
```

### Deploy

O `render.yaml` publica tudo num único serviço: o build compila o front-end e a API FastAPI entrega os arquivos estáticos. Para usar PostgreSQL, defina `DATABASE_URL` (e adicione `psycopg[binary]` ao `requirements.txt`).

## Funcionalidades

- **Dashboard:** total de imóveis, preço médio, R$/m² médio, valorização e bairros mais caros.
- **Imóveis:** cadastro, edição, remoção, filtros (bairro, tipo, quartos, preço) e comparação lado a lado de até 4 imóveis.
- **Mercado:** mediana do R$/m² por bairro e tipo, faixa de preços e índice mensal de valorização.
- **Oportunidades:** imóveis abaixo dos comparáveis, com mapa, preço justo estimado e atalho para o simulador.
- **Simulador:** SAC x Price, dinheiro necessário na compra (entrada, ITBI e cartório) e renda mínima.

## Estrutura

```
backend/
  app/
    main.py            # rotas da API
    models.py          # modelo Imovel (SQLAlchemy)
    analytics.py       # estatísticas de mercado
    oportunidades.py   # comparáveis e detector
    financiamento.py   # tabelas SAC e Price
    seed.py            # dados de demonstração
  tests/
frontend/
  src/
    pages/             # Dashboard, Imóveis, Mercado, Oportunidades, Simulador
    components/
```

## Roteiro

- [x] Estrutura e identidade visual
- [x] Cadastro de imóveis
- [x] Preço por m² e análise de mercado
- [x] Comparação e detector de oportunidades (com mapa)
- [x] Simulador financeiro (SAC e Price, ITBI e cartório)
- [x] Testes automatizados e deploy
- [ ] Relatórios em PDF para clientes
- [ ] Assistente com IA para descrever imóveis e explicar oportunidades
- [ ] Importar anúncios de fontes externas

## Como o detector de oportunidades funciona

Para cada imóvel, a API procura **comparáveis**: anúncios do mesmo bairro e tipo com área até 40% maior ou menor (se houver menos de 3, aceita outros tipos residenciais do bairro). O imóvel é marcado como oportunidade quando o seu R$/m² fica abaixo da mediana dos comparáveis pelo desconto mínimo escolhido (padrão: 12%). A API também estima o preço justo e a economia.

## Dados de demonstração

Na primeira execução a API cria 120 imóveis fictícios em 10 bairros do Rio de Janeiro. Os preços são aproximados e servem só para demonstrar a plataforma.
