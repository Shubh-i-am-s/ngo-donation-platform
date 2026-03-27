import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import api from '../../utils/api';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in leaflet with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// A simple dictionary to avoid too many API calls for common locations
const LOCATION_CACHE = {
  'Mumbai': { lat: 19.0760, lng: 72.8777 },
  'Delhi': { lat: 28.7041, lng: 77.1025 },
  'Bangalore': { lat: 12.9716, lng: 77.5946 },
  'Chennai': { lat: 13.0827, lng: 80.2707 },
  'Kolkata': { lat: 22.5726, lng: 88.3639 },
  'Pune': { lat: 18.5204, lng: 73.8567 },
  'Hyderabad': { lat: 17.3850, lng: 78.4867 },
};

const geocodeLocation = async (locationString) => {
  if (!locationString) return null;
  
  // Check fast cache first
  const key = Object.keys(LOCATION_CACHE).find(k => locationString.toLowerCase().includes(k.toLowerCase()));
  if (key) return LOCATION_CACHE[key];

  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationString)}`);
    const data = await response.json();
    if (data && data.length > 0) {
      return { 
        lat: parseFloat(data[0].lat), 
        lng: parseFloat(data[0].lon) 
      };
    }
  } catch (error) {
    console.error("Geocoding failed for", locationString, error);
  }
  return null;
};

const NGOMap = ({ ngos: initialNgos }) => {
  const [mapData, setMapData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ngos, setNgos] = useState(initialNgos || []);

  useEffect(() => {
    if (!initialNgos) {
      // Fetch NGOs if not provided via props
      const fetchNGOs = async () => {
        try {
          const response = await api.get('/ngo/approved');
          setNgos(response.data);
        } catch (error) {
          console.error("Failed to fetch NGOs for map:", error);
          setNgos([]);
        }
      };
      fetchNGOs();
    } else {
      setNgos(initialNgos);
    }
  }, [initialNgos]);

  useEffect(() => {
    const processLocations = async () => {
      if (!Array.isArray(ngos) || ngos.length === 0) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const locations = [];
      
      for (const ngo of ngos) {
        if (ngo.location) {
          let coords = await geocodeLocation(ngo.location);
          if (!coords) {
             // Fallback to random coordinate near central India for testing
             coords = { 
               lat: 20.5937 + (Math.random() - 0.5) * 5, 
               lng: 78.9629 + (Math.random() - 0.5) * 5 
             };
          }
          locations.push({ ...ngo, coords });
          // Delay to respect nominatim rate limit (1 request per second)
          await new Promise(r => setTimeout(r, 1000));
        }
      }
      
      setMapData(locations);
      setIsLoading(false);
    };

    processLocations();
  }, [ngos]);

  // Default center (India)
  const defaultCenter = [20.5937, 78.9629];
  const zoomLevel = 4;

  if (isLoading) {
    return (
      <div className="h-[500px] w-full rounded-3xl bg-slate-100 animate-pulse flex flex-col items-center justify-center border border-slate-200">
        <MapPin className="h-10 w-10 text-indigo-400 mb-4 animate-bounce" />
        <p className="text-slate-500 font-medium">Locating NGOs on the map...</p>
      </div>
    );
  }

  if (mapData.length === 0) {
    return null;
  }

  return (
    <div className="rounded-3xl overflow-hidden shadow-lg border border-slate-200">
      <MapContainer 
        center={mapData.length > 0 ? [mapData[0].coords.lat, mapData[0].coords.lng] : defaultCenter} 
        zoom={mapData.length > 0 ? 5 : zoomLevel} 
        scrollWheelZoom={false}
        className="h-[500px] w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {mapData.map((ngo) => (
          <Marker key={ngo.id} position={[ngo.coords.lat, ngo.coords.lng]}>
            <Popup className="rounded-xl border-0 overflow-hidden min-w-[200px] p-0 shadow-xl">
              <div className="p-4">
                <h3 className="font-bold text-slate-800 text-lg mb-1">{ngo.ngo_name}</h3>
                <p className="text-xs font-medium text-slate-500 mb-3 flex items-center">
                  <MapPin className="h-3 w-3 mr-1 text-indigo-500" />
                  {ngo.location}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 text-center">
                  <Link 
                    to={`/ngos/${ngo.id}`} 
                    className="inline-block w-full py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20"
                  >
                    View & Donate
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default NGOMap;
