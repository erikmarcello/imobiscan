"""Simulador de financiamento imobiliário (tabelas SAC e Price) e custos de compra."""
from pydantic import BaseModel, Field, model_validator


class Simulacao(BaseModel):
    valor_imovel: float = Field(gt=0)
    entrada: float = Field(ge=0)
    taxa_anual_pct: float = Field(gt=0, le=40, description="Juros efetivos ao ano, em %")
    prazo_meses: int = Field(ge=12, le=420)
    itbi_pct: float = Field(default=3.0, ge=0, le=10, description="ITBI estimado, em % do valor")
    cartorio_pct: float = Field(default=1.5, ge=0, le=10, description="Escritura e registro estimados, em % do valor")

    @model_validator(mode="after")
    def entrada_menor_que_valor(self):
        if self.entrada >= self.valor_imovel:
            raise ValueError("A entrada precisa ser menor que o valor do imóvel")
        return self


def taxa_mensal(taxa_anual_pct: float) -> float:
    return (1 + taxa_anual_pct / 100) ** (1 / 12) - 1


def tabela_price(principal: float, i: float, n: int) -> list[dict]:
    parcela = principal * i / (1 - (1 + i) ** -n)
    saldo, linhas = principal, []
    for mes in range(1, n + 1):
        juros = saldo * i
        amortizacao = parcela - juros
        saldo = max(saldo - amortizacao, 0)
        linhas.append({"mes": mes, "parcela": parcela, "juros": juros, "amortizacao": amortizacao, "saldo": saldo})
    return linhas


def tabela_sac(principal: float, i: float, n: int) -> list[dict]:
    amortizacao = principal / n
    saldo, linhas = principal, []
    for mes in range(1, n + 1):
        juros = saldo * i
        saldo = max(saldo - amortizacao, 0)
        linhas.append({"mes": mes, "parcela": amortizacao + juros, "juros": juros, "amortizacao": amortizacao, "saldo": saldo})
    return linhas


def _resumo(linhas: list[dict]) -> dict:
    total = sum(l["parcela"] for l in linhas)
    return {
        "primeira_parcela": round(linhas[0]["parcela"], 2),
        "ultima_parcela": round(linhas[-1]["parcela"], 2),
        "total_pago": round(total, 2),
        "total_juros": round(sum(l["juros"] for l in linhas), 2),
        # um ponto por ano para o gráfico
        "evolucao": [
            {"mes": l["mes"], "parcela": round(l["parcela"], 2), "saldo": round(l["saldo"], 2)}
            for l in linhas
            if l["mes"] == 1 or l["mes"] % 12 == 0
        ],
    }


def simular(s: Simulacao) -> dict:
    principal = s.valor_imovel - s.entrada
    i = taxa_mensal(s.taxa_anual_pct)
    itbi = s.valor_imovel * s.itbi_pct / 100
    cartorio = s.valor_imovel * s.cartorio_pct / 100
    return {
        "valor_financiado": round(principal, 2),
        "entrada_pct": round(s.entrada / s.valor_imovel * 100, 1),
        "taxa_mensal_pct": round(i * 100, 4),
        "custos_compra": {"itbi": round(itbi, 2), "cartorio": round(cartorio, 2), "total": round(itbi + cartorio, 2)},
        "dinheiro_na_mao": round(s.entrada + itbi + cartorio, 2),
        "renda_minima_sac": round(tabela_sac(principal, i, s.prazo_meses)[0]["parcela"] / 0.30, 2),
        "price": _resumo(tabela_price(principal, i, s.prazo_meses)),
        "sac": _resumo(tabela_sac(principal, i, s.prazo_meses)),
    }
