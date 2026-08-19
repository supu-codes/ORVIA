import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import "./MapView.css";


// Fix Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",

  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",

  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});


const ORGAN_LOCATION = [18.5204, 73.8567];

const HOSPITALS = {
  "Hospital A": [18.5314, 73.8446],
  "Hospital B": [18.5432, 73.8567],
};


// Demo routes
const ROUTES = {
  "Route A": [
    ORGAN_LOCATION,
    [18.524, 73.853],
    [18.528, 73.849],
    HOSPITALS["Hospital A"],
  ],

  "Route B": [
    ORGAN_LOCATION,
    [18.527, 73.858],
    [18.535, 73.859],
    HOSPITALS["Hospital A"],
  ],

  "Route C": [
    ORGAN_LOCATION,
    [18.528, 73.862],
    [18.537, 73.861],
    HOSPITALS["Hospital B"],
  ],
};


function MapView({
  route = "Route A",
  destination = "Hospital A",
  travelTime = 0,
}) {

  const routeCoordinates =
    ROUTES[route] || ROUTES["Route A"];

  const hospitalLocation =
    HOSPITALS[destination] ||
    HOSPITALS["Hospital A"];


  return (

    <div className="map-wrapper">

      <MapContainer
        center={ORGAN_LOCATION}
        zoom={13}
        scrollWheelZoom={true}
        className="orvia-map"
      >

        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />


        {/* ORGAN */}

        <Marker position={ORGAN_LOCATION}>

          <Popup>
            Kidney #K174
            <br />
            Organ origin
          </Popup>

        </Marker>


        {/* HOSPITAL */}

        <Marker position={hospitalLocation}>

          <Popup>
            {destination}
            <br />
            Receiving hospital
          </Popup>

        </Marker>


        {/* ROUTE */}

        <Polyline
          positions={routeCoordinates}
          pathOptions={{
            color: "#004526",
            weight: 6,
            opacity: 0.9,
          }}
        />


        {/* ROUTE INFO */}

        <div className="map-info">
          <strong>{route}</strong>
          <span>{travelTime} min</span>
        </div>

      </MapContainer>

    </div>
  );
}


export default MapView;