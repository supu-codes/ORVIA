import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from 'react-leaflet'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function MapView({ route = 'Route A', expanded = false }) {

  // Demo coordinates
  // We will replace these with backend route data later.
  const organ = [18.5204, 73.8567]
  const hospital = [18.5314, 73.8446]

  const routeA = [
    organ,
    [18.5240, 73.8510],
    [18.5275, 73.8480],
    hospital,
  ]

  const routeB = [
    organ,
    [18.5165, 73.8620],
    [18.5215, 73.8660],
    [18.5280, 73.8560],
    hospital,
  ]

  const selectedRoute = route === 'Route B'
    ? routeB
    : routeA

  return (
    <div
      className={`map-container ${
        expanded ? 'map-expanded' : ''
      }`}
    >

      <MapContainer
        center={organ}
        zoom={13}
        scrollWheelZoom={true}
        className="orvia-map"
      >

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker
          position={organ}
          icon={defaultIcon}
        >
          <Popup>
            🫀 Organ<br />
            Kidney #K174
          </Popup>
        </Marker>

        <Marker
          position={hospital}
          icon={defaultIcon}
        >
          <Popup>
            🏥 Hospital A
          </Popup>
        </Marker>

        <Polyline
          positions={selectedRoute}
          pathOptions={{
            weight: 5,
          }}
        />

      </MapContainer>

      <div className="map-overlay">

        <span className="card-label">
          LIVE ROUTE
        </span>

        <strong>
          {route}
        </strong>

      </div>

    </div>
  )
}

export default MapView