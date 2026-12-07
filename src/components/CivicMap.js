import React, { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow
});

const HYDERABAD = [17.385, 78.4867];

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitude: Number(event.latlng.lat.toFixed(6)),
        longitude: Number(event.latlng.lng.toFixed(6))
      });
    }
  });
  return null;
}

export default function CivicMap({
  complaints = [],
  selectable = false,
  onLocationSelect
}) {
  const [selectedLocation, setSelectedLocation] = useState(null);

  const selectLocation = coordinates => {
    setSelectedLocation(coordinates);
    if (onLocationSelect) onLocationSelect(coordinates);
  };

  const locatedComplaints = complaints.filter(c =>
    Number.isFinite(Number(c.latitude)) &&
    Number.isFinite(Number(c.longitude)) &&
    c.latitude !== null && c.longitude !== null
  );

  return (
    <div className="civic-map-container">
      <MapContainer
        center={HYDERABAD}
        zoom={12}
        scrollWheelZoom
        style={{ height: "430px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {selectable && <MapClickHandler onSelect={selectLocation} />}

        {selectedLocation && (
          <Marker position={[selectedLocation.latitude, selectedLocation.longitude]}>
            <Popup>Selected location for this complaint</Popup>
          </Marker>
        )}

        {locatedComplaints.map(complaint => (
          <Marker
            key={complaint.id}
            position={[Number(complaint.latitude), Number(complaint.longitude)]}
          >
            <Popup>
              <div className="map-popup">
                <strong>{complaint.category}</strong>
                <p>{complaint.description}</p>
                <p><b>ID:</b> {complaint.id}</p>
                <p><b>Status:</b> {complaint.status}</p>
                <p><b>Location:</b> {complaint.location}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {selectable && <p className="map-instruction">Click the map to place a pin at the exact issue location.</p>}
      {!selectable && locatedComplaints.length === 0 && (
        <p className="map-instruction">No geotagged complaints yet. New complaints will appear here after a citizen selects a map location.</p>
      )}
    </div>
  );
}
