import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { MapPin, Search, X, Navigation } from 'lucide-react';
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

import { geocodeLocation } from '../../utils/geocoding';

// Component to handle map view movements
const MapController = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, {
        duration: 1.5
      });
    }
  }, [center, zoom, map]);
  return null;
};

const NGOMap = ({ ngos: initialNgos }) => {
  const [mapData, setMapData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ngos, setNgos] = useState(initialNgos || []);
  const [searchInput, setSearchInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  // Default values
  const defaultCenter = [20.5937, 78.9629]; // India
  const defaultZoom = 4;
  
  const [mapView, setMapView] = useState({
    center: defaultCenter,
    zoom: defaultZoom
  });

  useEffect(() => {
    if (!initialNgos) {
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
             coords = { 
               lat: 20.5937 + (Math.random() - 0.5) * 5, 
               lng: 78.9629 + (Math.random() - 0.5) * 5 
             };
          }
          locations.push({ ...ngo, coords });
          // Respect nominatim rate limit
          await new Promise(r => setTimeout(r, 1000));
        }
      }
      
      setMapData(locations);
      
      // If we have data, center on the first one initially
      if (locations.length > 0) {
        setMapView({
          center: [locations[0].coords.lat, locations[0].coords.lng],
          zoom: 6
        });
      }
      
      setIsLoading(false);
    };

    processLocations();
  }, [ngos]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    setIsSearching(true);
    const coords = await geocodeLocation(searchInput);
    setIsSearching(false);

    if (coords) {
      setMapView({
        center: [coords.lat, coords.lng],
        zoom: 10
      });
    } else {
      alert("Location not found. Please try another area.");
    }
  };

  const clearSearch = () => {
    setSearchInput('');
    setMapView({
      center: defaultCenter,
      zoom: defaultZoom
    });
  };

  if (isLoading) {
    return (
      <div className="h-[500px] w-full rounded-3xl bg-slate-100 animate-pulse flex flex-col items-center justify-center border border-slate-200">
        <MapPin className="h-10 w-10 text-indigo-400 mb-4 animate-bounce" />
        <p className="text-slate-500 font-medium">Locating NGOs on the map...</p>
      </div>
    );
  }

  return (
    <div className="rounded-3xl overflow-hidden shadow-lg border border-slate-200 relative group">
      {/* Search Overlay */}
      <div className="absolute top-4 left-4 right-4 z-[1000] max-w-md mx-auto pointer-events-none">
        <form 
          onSubmit={handleSearch}
          className="pointer-events-auto bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-xl border border-white/40 flex items-center gap-2 transition-all hover:bg-white"
        >
          <div className="pl-3">
            <Search className={`h-5 w-5 ${isSearching ? 'text-indigo-600 animate-spin' : 'text-slate-400'}`} />
          </div>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search for a city or area..."
            className="flex-1 bg-transparent py-2.5 px-1 outline-none text-slate-800 placeholder:text-slate-400 font-medium text-sm"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={isSearching}
            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-600/20 disabled:opacity-50 flex items-center gap-2"
          >
            <span>Search</span>
            <Navigation className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>

      <MapContainer 
        center={mapView.center} 
        zoom={mapView.zoom} 
        scrollWheelZoom={false}
        className="h-[500px] w-full z-0"
      >
        <MapController center={mapView.center} zoom={mapView.zoom} />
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
