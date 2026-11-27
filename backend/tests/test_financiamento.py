import pytest

from app.financiamento import Simulacao, simular, tabela_price, tabela_sac, taxa_mensal


def test_taxa_mensal_equivalente():
    assert (1 + taxa_mensal(12)) ** 12 == pytest.approx(1.12)


def test_price_parcela_fixa_e_quita():
    linhas = tabela_price(100000, 0.01, 120)
    assert linhas[0]["parcela"] == pytest.approx(linhas[-1]["parcela"])
    assert linhas[-1]["saldo"] == pytest.approx(0, abs=0.01)


def test_sac_decrescente_e_quita():
    linhas = tabela_sac(100000, 0.01, 120)
    assert linhas[0]["parcela"] > linhas[-1]["parcela"]
    assert linhas[-1]["saldo"] == pytest.approx(0, abs=0.01)


def test_sac_paga_menos_juros_que_price():
    r = simular(Simulacao(valor_imovel=500000, entrada=100000, taxa_anual_pct=10, prazo_meses=360))
    assert r["sac"]["total_juros"] < r["price"]["total_juros"]
    assert r["custos_compra"]["itbi"] == 15000


def test_entrada_maior_que_valor_invalida():
    with pytest.raises(ValueError):
        Simulacao(valor_imovel=100000, entrada=100000, taxa_anual_pct=10, prazo_meses=120)
