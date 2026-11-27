from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import analytics, financiamento, models, oportunidades, schemas
from .db import Base, SessionLocal, engine, get_db
from .seed import popular_se_vazio


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        popular_se_vazio(db)
    yield


app = FastAPI(title="ImobiScan API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/imoveis", response_model=list[schemas.ImovelOut])
def listar_imoveis(
    bairro: str | None = None,
    tipo: str | None = None,
    quartos_min: int | None = Query(None, ge=0),
    preco_max: float | None = Query(None, gt=0),
    busca: str | None = None,
    db: Session = Depends(get_db),
):
    q = select(models.Imovel)
    if bairro:
        q = q.where(models.Imovel.bairro == bairro)
    if tipo:
        q = q.where(models.Imovel.tipo == tipo)
    if quartos_min is not None:
        q = q.where(models.Imovel.quartos >= quartos_min)
    if preco_max is not None:
        q = q.where(models.Imovel.preco <= preco_max)
    if busca:
        q = q.where(models.Imovel.titulo.ilike(f"%{busca}%"))
    return db.scalars(q.order_by(models.Imovel.anunciado_em.desc())).all()


@app.get("/api/imoveis/{imovel_id}", response_model=schemas.ImovelOut)
def obter_imovel(imovel_id: int, db: Session = Depends(get_db)):
    imovel = db.get(models.Imovel, imovel_id)
    if not imovel:
        raise HTTPException(404, "Imóvel não encontrado")
    return imovel


@app.post("/api/imoveis", response_model=schemas.ImovelOut, status_code=201)
def criar_imovel(dados: schemas.ImovelCreate, db: Session = Depends(get_db)):
    valores = dados.model_dump(exclude_none=True)
    imovel = models.Imovel(**valores)
    db.add(imovel)
    db.commit()
    db.refresh(imovel)
    return imovel


@app.put("/api/imoveis/{imovel_id}", response_model=schemas.ImovelOut)
def atualizar_imovel(imovel_id: int, dados: schemas.ImovelUpdate, db: Session = Depends(get_db)):
    imovel = db.get(models.Imovel, imovel_id)
    if not imovel:
        raise HTTPException(404, "Imóvel não encontrado")
    for campo, valor in dados.model_dump(exclude_none=True).items():
        setattr(imovel, campo, valor)
    db.commit()
    db.refresh(imovel)
    return imovel


@app.delete("/api/imoveis/{imovel_id}", status_code=204)
def remover_imovel(imovel_id: int, db: Session = Depends(get_db)):
    imovel = db.get(models.Imovel, imovel_id)
    if not imovel:
        raise HTTPException(404, "Imóvel não encontrado")
    db.delete(imovel)
    db.commit()


@app.get("/api/bairros", response_model=list[str])
def listar_bairros(db: Session = Depends(get_db)):
    return db.scalars(select(models.Imovel.bairro).distinct().order_by(models.Imovel.bairro)).all()


@app.get("/api/mercado/resumo")
def mercado_resumo(db: Session = Depends(get_db)):
    return analytics.resumo_geral(db.scalars(select(models.Imovel)).all())


@app.get("/api/mercado/bairros")
def mercado_bairros(tipo: str | None = None, db: Session = Depends(get_db)):
    q = select(models.Imovel)
    if tipo:
        q = q.where(models.Imovel.tipo == tipo)
    return analytics.por_bairro(db.scalars(q).all())


@app.get("/api/mercado/tendencia")
def mercado_tendencia(bairro: str | None = None, db: Session = Depends(get_db)):
    q = select(models.Imovel)
    if bairro:
        q = q.where(models.Imovel.bairro == bairro)
    return analytics.tendencia_mensal(db.scalars(q).all())


@app.get("/api/oportunidades")
def listar_oportunidades(desconto_min: float = Query(12, ge=0, le=90), db: Session = Depends(get_db)):
    todos = db.scalars(select(models.Imovel)).all()
    por_id = {i.id: i for i in todos}
    resultado = []
    for op in oportunidades.detectar(todos, desconto_min / 100):
        imovel = schemas.ImovelOut.model_validate(por_id[op["imovel_id"]]).model_dump()
        resultado.append({**op, "imovel": imovel})
    return resultado


@app.get("/api/imoveis/{imovel_id}/avaliacao")
def avaliar_imovel(imovel_id: int, db: Session = Depends(get_db)):
    todos = db.scalars(select(models.Imovel)).all()
    alvo = next((i for i in todos if i.id == imovel_id), None)
    if not alvo:
        raise HTTPException(404, "Imóvel não encontrado")
    avaliacao = oportunidades.avaliar(alvo, todos)
    if not avaliacao:
        raise HTTPException(422, "Poucos imóveis comparáveis para avaliar")
    return avaliacao


@app.get("/api/comparar", response_model=list[schemas.ImovelOut])
def comparar(ids: str = Query(..., description="IDs separados por vírgula"), db: Session = Depends(get_db)):
    try:
        lista = [int(x) for x in ids.split(",") if x.strip()]
    except ValueError:
        raise HTTPException(422, "IDs inválidos")
    if not 2 <= len(lista) <= 4:
        raise HTTPException(422, "Escolha de 2 a 4 imóveis")
    imoveis = [db.get(models.Imovel, i) for i in lista]
    if any(i is None for i in imoveis):
        raise HTTPException(404, "Imóvel não encontrado")
    return imoveis


@app.post("/api/simulador")
def simulador(dados: financiamento.Simulacao):
    return financiamento.simular(dados)


# Em produção a API também entrega o front-end já compilado (frontend/dist).
FRONT = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if FRONT.exists():
    app.mount("/assets", StaticFiles(directory=FRONT / "assets"), name="assets")

    @app.get("/{caminho:path}", include_in_schema=False)
    def front(caminho: str):
        arquivo = FRONT / caminho
        if caminho and arquivo.is_file():
            return FileResponse(arquivo)
        return FileResponse(FRONT / "index.html")
