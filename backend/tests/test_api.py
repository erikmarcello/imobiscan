def novo(client, **extra):
    dados = {"titulo": "Apto teste", "bairro": "Tijuca", "area_m2": 80, "preco": 720000} | extra
    return client.post("/api/imoveis", json=dados)


def test_seed_cria_imoveis(client):
    imoveis = client.get("/api/imoveis").json()
    assert len(imoveis) == 120
    assert all(i["preco_m2"] > 0 for i in imoveis)


def test_crud_completo(client):
    r = novo(client)
    assert r.status_code == 201
    imovel = r.json()
    assert imovel["preco_m2"] == 9000

    r = client.put(f"/api/imoveis/{imovel['id']}", json={**imovel, "preco": 800000})
    assert r.json()["preco_m2"] == 10000

    assert client.delete(f"/api/imoveis/{imovel['id']}").status_code == 204
    assert client.get(f"/api/imoveis/{imovel['id']}").status_code == 404


def test_validacao(client):
    assert novo(client, area_m2=0).status_code == 422
    assert novo(client, preco=-1).status_code == 422


def test_filtros(client):
    imoveis = client.get("/api/imoveis", params={"bairro": "Leblon", "quartos_min": 2}).json()
    assert imoveis and all(i["bairro"] == "Leblon" and i["quartos"] >= 2 for i in imoveis)


def test_mercado(client):
    resumo = client.get("/api/mercado/resumo").json()
    assert resumo["total"] == 120 and resumo["bairros"] == 10
    bairros = client.get("/api/mercado/bairros").json()
    medianas = [b["preco_m2_mediano"] for b in bairros]
    assert medianas == sorted(medianas, reverse=True)
    assert bairros[0]["bairro"] == "Leblon"


def test_oportunidade_detectada(client):
    # imóvel bem abaixo do mercado do bairro deve aparecer no topo
    barato = novo(client, bairro="Copacabana", area_m2=90, preco=650000, quartos=3).json()
    ops = client.get("/api/oportunidades", params={"desconto_min": 20}).json()
    ids = [o["imovel_id"] for o in ops]
    assert barato["id"] in ids
    op = next(o for o in ops if o["imovel_id"] == barato["id"])
    assert op["desconto_pct"] >= 20 and op["comparaveis"] >= 3


def test_comparar(client):
    assert client.get("/api/comparar", params={"ids": "1,2,3"}).status_code == 200
    assert client.get("/api/comparar", params={"ids": "1"}).status_code == 422
