"""Detector de oportunidades: compara cada imóvel com anúncios parecidos (comparáveis)."""
from statistics import median

from .models import Imovel

DESCONTO_PADRAO = 0.12  # 12% abaixo da mediana dos comparáveis
MIN_COMPARAVEIS = 3


def comparaveis(alvo: Imovel, todos: list[Imovel], tolerancia_area: float = 0.4) -> list[Imovel]:
    """Imóveis do mesmo bairro e tipo com área parecida.

    Se não houver comparáveis suficientes do mesmo tipo, usa qualquer tipo residencial do bairro.
    """
    def parecido(i: Imovel, mesmo_tipo: bool) -> bool:
        if i.id == alvo.id or i.bairro != alvo.bairro:
            return False
        if mesmo_tipo and i.tipo != alvo.tipo:
            return False
        if not mesmo_tipo and (i.tipo == "Sala comercial") != (alvo.tipo == "Sala comercial"):
            return False
        return abs(i.area_m2 - alvo.area_m2) <= alvo.area_m2 * tolerancia_area

    lista = [i for i in todos if parecido(i, True)]
    if len(lista) < MIN_COMPARAVEIS:
        lista = [i for i in todos if parecido(i, False)]
    return lista


def avaliar(alvo: Imovel, todos: list[Imovel]) -> dict | None:
    comps = comparaveis(alvo, todos)
    if len(comps) < MIN_COMPARAVEIS:
        return None
    mediana_m2 = median(c.preco_m2 for c in comps)
    desconto = 1 - alvo.preco_m2 / mediana_m2
    return {
        "imovel_id": alvo.id,
        "comparaveis": len(comps),
        "comparaveis_ids": [c.id for c in comps],
        "mediana_m2_comparaveis": round(mediana_m2, 2),
        "preco_justo_estimado": round(mediana_m2 * alvo.area_m2, -3),
        "desconto_pct": round(desconto * 100, 1),
        "economia_estimada": round(mediana_m2 * alvo.area_m2 - alvo.preco, -3),
    }


def detectar(todos: list[Imovel], desconto_min: float = DESCONTO_PADRAO) -> list[dict]:
    resultados = []
    for imovel in todos:
        avaliacao = avaliar(imovel, todos)
        if avaliacao and avaliacao["desconto_pct"] >= desconto_min * 100:
            resultados.append(avaliacao)
    return sorted(resultados, key=lambda r: r["desconto_pct"], reverse=True)
