import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { moeda } from '../format'
import type { Imovel } from '../types'

export type Ponto = { imovel: Imovel; cor: string; detalhe?: string }

export default function MapaImoveis({ pontos, altura = 420 }: { pontos: Ponto[]; altura?: number }) {
  return (
    <MapContainer center={[-22.95, -43.35]} zoom={11} style={{ height: altura }} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      {pontos
        .filter((p) => p.imovel.lat !== null && p.imovel.lng !== null)
        .map(({ imovel, cor, detalhe }) => (
          <CircleMarker
            key={imovel.id}
            center={[imovel.lat!, imovel.lng!]}
            radius={7}
            pathOptions={{ color: cor, fillColor: cor, fillOpacity: 0.8, weight: 1 }}
          >
            <Popup>
              <strong>{imovel.titulo}</strong>
              <br />
              {moeda(imovel.preco)} · {imovel.area_m2} m²
              <br />
              {moeda(imovel.preco_m2)}/m²
              {detalhe && (
                <>
                  <br />
                  {detalhe}
                </>
              )}
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  )
}
