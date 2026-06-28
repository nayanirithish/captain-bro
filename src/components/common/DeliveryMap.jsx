import React, { useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { FaMotorcycle } from 'react-icons/fa';
import { SettingsContext } from '../../context/SettingsContext';
import 'leaflet/dist/leaflet.css';

// Default Warangal Coordinates (Fallback)
const FALLBACK_RESTAURANT = { lat: 17.9689, lng: 79.5941 }; // Chowrasta
const DEFAULT_CUSTOMER = { lat: 18.0076, lng: 79.5623 }; // Hanamkonda

// Fix default Leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom Icons
const riderIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3753/3753066.png', // Delivery scooter
  iconSize: [38, 38],
  iconAnchor: [19, 38],
});

const storeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3144/3144456.png', // Store
  iconSize: [38, 38],
  iconAnchor: [19, 38],
});

const customerIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/25/25694.png', // Home
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export const DeliveryMap = ({
  riderLat,
  riderLng,
  customerLat = DEFAULT_CUSTOMER.lat,
  customerLng = DEFAULT_CUSTOMER.lng,
  status = 'dispatched'
}) => {
  const { storeSettings } = useContext(SettingsContext);
  
  // Use DB settings if available, else fallback
  const restaurantLat = storeSettings?.store_lat || FALLBACK_RESTAURANT.lat;
  const restaurantLng = storeSettings?.store_lng || FALLBACK_RESTAURANT.lng;

  const currentRiderLat = riderLat || restaurantLat;
  const currentRiderLng = riderLng || restaurantLng;

  const polylinePositions = [
    [restaurantLat, restaurantLng],
    [currentRiderLat, currentRiderLng],
    [customerLat, customerLng]
  ];

  return (
    <div className="relative w-full h-[240px] bg-neutral-light border border-neutral-border rounded-3xl overflow-hidden shadow-xs">
      <MapContainer 
        center={[currentRiderLat, currentRiderLng]} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        {/* Path line */}
        <Polyline positions={polylinePositions} color="#8B0000" weight={4} dashArray="5, 10" />

        {/* Store Marker */}
        <Marker position={[restaurantLat, restaurantLng]} icon={storeIcon}>
          <Popup>Restaurant</Popup>
        </Marker>

        {/* Customer Marker */}
        <Marker position={[customerLat, customerLng]} icon={customerIcon}>
          <Popup>Customer</Popup>
        </Marker>

        {/* Rider Marker */}
        <Marker position={[currentRiderLat, currentRiderLng]} icon={riderIcon}>
          <Popup>Your Delivery Partner</Popup>
        </Marker>
      </MapContainer>

      {/* Floating Info Overlay */}
      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-neutral-border/60 shadow-md flex items-center gap-2.5 z-[1000] text-left">
        <div className="p-2 bg-primary/10 text-primary rounded-xl text-xs">
          <FaMotorcycle />
        </div>
        <div className="flex flex-col">
          <span className="text-[8px] font-black uppercase text-neutral-dark/40 tracking-wider">Transit status</span>
          <span className="text-xs font-extrabold text-neutral-dark capitalize">
            {status === 'dispatched' ? 'Assigned' : status === 'picked_up' ? 'Out for Delivery' : 'Delivered'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DeliveryMap;
