import { useState, useEffect } from "react";
import { MapPin, Building2, Navigation, Filter, Percent, Check } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png"
});

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity;
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const CATEGORIES = ["All", "Food", "Clothes", "Education", "Health"];

const NGOList = () => {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLoc, setUserLoc] = useState(null);
  
  // Filters and Match
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortByDistance, setSortByDistance] = useState(false);
  const [donationInput, setDonationInput] = useState("");
  const [donorItems, setDonorItems] = useState([]);

  useEffect(() => {
    // Get user location
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLoc({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (error) => console.log("Geolocation error:", error)
      );
    }
    
    // Fetch NGOs
    const fetchNGOs = async () => {
      try {
        const res = await api.get("/ngo/approved");
        setNgos(res.data);
      } catch (error) {
        console.error("Error fetching NGOs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNGOs();
  }, []);

  const handleAddDonationItem = (e) => {
    if (e.key === 'Enter' && donationInput.trim()) {
      setDonorItems([...new Set([...donorItems, donationInput.trim()])]);
      setDonationInput("");
    }
  };

  const removeDonationItem = (item) => {
    setDonorItems(donorItems.filter(i => i !== item));
  };

  // Processing NGOs
  let processedNgos = ngos.map((ngo) => {
    // Distance
    const distanceVal = userLoc && ngo.latitude && ngo.longitude
      ? calculateDistance(userLoc.lat, userLoc.lng, ngo.latitude, ngo.longitude)
      : Infinity;
    
    // Match
    let matchPercent = 0;
    const needs = ngo.needs || [];
    if (needs.length > 0 && donorItems.length > 0) {
      const matchedNeeds = needs.filter(need => {
        const needText = `${need.need_title} ${need.description}`.toLowerCase();
        return donorItems.some(item => needText.includes(item.toLowerCase()));
      });
      matchPercent = Math.round((matchedNeeds.length / needs.length) * 100);
    }

    return {
      ...ngo,
      distanceStr: distanceVal !== Infinity ? `${distanceVal.toFixed(1)} km away` : "Distance unknown",
      distanceVal,
      matchPercent
    };
  });

  // Filtering
  if (selectedCategory !== "All") {
    processedNgos = processedNgos.filter((n) => 
      n.description?.toLowerCase().includes(selectedCategory.toLowerCase()) || 
      n.ngo_name?.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      n.needs?.some(need => need.need_title.toLowerCase().includes(selectedCategory.toLowerCase()))
    );
  }

  // Sorting
  if (donorItems.length > 0) {
    // Primary sort by Match %, then Distance
    processedNgos.sort((a, b) => {
      if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
      if (sortByDistance) return a.distanceVal - b.distanceVal;
      return 0;
    });
  } else if (sortByDistance && userLoc) {
    processedNgos.sort((a, b) => a.distanceVal - b.distanceVal);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">Discover NGOs Near You</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Find organizations close to your location and support their specific needs directly.
          </p>
        </div>

        {/* Map View */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 mb-8 h-96 w-full relative z-0">
          <MapContainer center={userLoc ? [userLoc.lat, userLoc.lng] : [20.5937, 78.9629]} zoom={userLoc ? 11 : 4} className="h-full w-full rounded-2xl">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {userLoc && (
              <Marker position={[userLoc.lat, userLoc.lng]}>
                 <Popup>You are here</Popup>
              </Marker>
            )}
            {processedNgos.map(ngo => ngo.latitude && ngo.longitude ? (
              <Marker key={ngo.id} position={[ngo.latitude, ngo.longitude]}>
                <Popup>
                  <div className="font-semibold">{ngo.ngo_name}</div>
                  <div className="text-xs text-slate-500">{ngo.distanceStr}</div>
                  {donorItems.length > 0 && ngo.matchPercent > 0 && (
                    <div className="text-xs font-bold text-indigo-600 mt-1">{ngo.matchPercent}% Match</div>
                  )}
                </Popup>
              </Marker>
            ) : null)}
          </MapContainer>
        </div>

        {/* Smart Matching Input */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8 relative z-10">
          <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
            <Percent className="h-5 w-5 text-indigo-500" /> Smart Match
          </h3>
          <p className="text-sm text-slate-500 mb-4">Type items you want to donate and press Enter to find the best matched NGOs.</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {donorItems.map(item => (
              <span key={item} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg text-sm font-medium flex items-center gap-1 leading-none">
                {item} <button onClick={() => removeDonationItem(item)} className="hover:text-rose-500 font-bold ml-1">&times;</button>
              </span>
            ))}
          </div>
          <input
            type="text"
            placeholder="e.g. Blankets, Rice, Books... (Press Enter)"
            className="w-full lg:w-1/2 border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
            value={donationInput}
            onChange={(e) => setDonationInput(e.target.value)}
            onKeyDown={handleAddDonationItem}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 gap-4 relative z-10">
           <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
             <Filter className="h-5 w-5 text-slate-400" />
             {CATEGORIES.map(cat => (
                <button 
                  key={cat} 
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedCategory === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
             ))}
           </div>
           
           <button 
             onClick={() => setSortByDistance(!sortByDistance)}
             disabled={!userLoc}
             className={`flex items-center space-x-2 px-5 py-2.5 outline-none rounded-xl text-sm font-medium transition-all ${
               sortByDistance ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
             } ${!userLoc && 'opacity-50 cursor-not-allowed'}`}
           >
             <Navigation className="h-4 w-4" />
             <span>{sortByDistance ? "Nearest First Active" : "Sort by Nearest"}</span>
           </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : processedNgos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {processedNgos.map((ngo) => (
              <div key={ngo.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 flex flex-col h-full relative z-0">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-14 w-14 bg-indigo-50 rounded-2xl flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    {ngo.distanceStr !== "Distance unknown" && (
                      <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-semibold">
                        {ngo.distanceStr}
                      </span>
                    )}
                    {donorItems.length > 0 && (
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        ngo.matchPercent >= 75 ? 'bg-indigo-100 text-indigo-700' : ngo.matchPercent > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {ngo.matchPercent}% Match {ngo.matchPercent >= 75 && '(Good)'}
                      </span>
                    )}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-slate-800 mb-2">{ngo.ngo_name}</h3>
                
                <div className="flex items-center text-slate-500 mb-4 text-sm">
                  <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{ngo.location || "Location not specified"}</span>
                </div>
                
                <p className="text-slate-600 mb-6 line-clamp-3 text-sm flex-grow">
                  {ngo.description || "No description provided."}
                </p>
                
                <div className="pt-4 border-t border-slate-100 mt-auto">
                  <Link 
                    to={`/ngos/${ngo.id}`} 
                    className="w-full py-3 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl font-medium transition-colors block text-center"
                  >
                    View Comparison & Donate
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm relative z-0">
            <Building2 className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No NGOs Found</h3>
            <p className="text-slate-500">We couldn't find any NGOs matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NGOList;
