import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../utils/api";
import { 
  Building2, MapPin, Edit3, Plus, PackageOpen, 
  CircleDollarSign, CheckCircle2, Clock,
  Search, X, Navigation
} from "lucide-react";
import toast from "react-hot-toast";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { geocodeLocation } from "../../utils/geocoding";

// Fix for default Leaflet marker icon in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png"
});

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return position === null ? null : <Marker position={position}></Marker>;
};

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

const NGODashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [needs, setNeeds] = useState([]);
  const [donations, setDonations] = useState({ itemDonations: [], moneyDonations: [] });
  const [profile, setProfile] = useState({ ngo_name: "", description: "", location: "", latitude: 20.5937, longitude: 78.9629 });
  const [newNeed, setNewNeed] = useState({ need_title: "", description: "" });
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [mapSearch, setMapSearch] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [mapView, setMapView] = useState({
    center: [20.5937, 78.9629],
    zoom: 4
  });

  useEffect(() => {
    fetchProfile();
    fetchNeeds();
    fetchDonations();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/ngo/profile");
      if (res.data) {
        const lat = res.data.latitude || 20.5937;
        const lng = res.data.longitude || 78.9629;
        setProfile({
          ...res.data,
          latitude: lat,
          longitude: lng
        });
        setMapView({
          center: [lat, lng],
          zoom: 8
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchNeeds = async () => {
    try {
      const res = await api.get("/ngo/my-needs");
      setNeeds(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchDonations = async () => {
    try {
      const res = await api.get("/ngo/donations");
      setDonations(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      // First try to register if not already, else update
      await api.post("/ngo/register", profile).catch(async () => {
        await api.put("/ngo/profile", profile);
      });
      toast.success("Profile updated successfully!");
      setIsProfileEditing(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    }
  };

  const handleAddNeed = async (e) => {
    e.preventDefault();
    try {
      await api.post("/ngo/needs", newNeed);
      toast.success("Need added successfully!");
      setNewNeed({ need_title: "", description: "" });
      fetchNeeds(); // Refresh
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add need");
    }
  };

  const handleUpdateDonationStatus = async (id, status) => {
    try {
      await api.put(`/ngo/donations/${id}/status`, { status });
      toast.success(`Donation marked as ${status}`);
      fetchDonations(); // Refresh
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleMapSearch = async (e) => {
    e.preventDefault();
    if (!mapSearch.trim()) return;

    setIsSearching(true);
    const coords = await geocodeLocation(mapSearch);
    setIsSearching(false);

    if (coords) {
      setMapView({
        center: [coords.lat, coords.lng],
        zoom: 12
      });
      // Also update profile coordinates to match search
      setProfile({
        ...profile,
        latitude: coords.lat,
        longitude: coords.lng
      });
    } else {
      toast.error("Location not found. Try another area.");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-slate-50">
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:block">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <div className="h-10 w-10 bg-rose-100 rounded-full flex items-center justify-center text-rose-600 font-bold text-xl">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize">NGO Portal</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: "overview", label: "Overview", icon: Building2 },
              { id: "needs", label: "Manage Needs", icon: Plus },
              { id: "donations", label: "Donations", icon: PackageOpen },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === tab.id
                    ? "bg-rose-50 text-rose-600 font-medium"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <div className="max-w-5xl">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
              {activeTab === "overview" && "Organization Profile"}
              {activeTab === "needs" && "Manage Requirements"}
              {activeTab === "donations" && "Received Donations"}
            </h1>
          </div>

          {activeTab === "overview" && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 max-w-2xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800">Public Information</h2>
                <button 
                  onClick={() => setIsProfileEditing(!isProfileEditing)}
                  className="text-slate-500 hover:text-rose-600 flex items-center space-x-1 text-sm font-medium transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  <span>{isProfileEditing ? "Cancel" : "Edit Details"}</span>
                </button>
              </div>

              {isProfileEditing ? (
                <form onSubmit={handleProfileUpdate} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Organization Name</label>
                    <input
                      type="text"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                      value={profile.ngo_name}
                      onChange={(e) => setProfile({ ...profile, ngo_name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                    <input
                      type="text"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea
                      rows="4"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                      value={profile.description}
                      onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Location on Map</label>
                    <div className="relative mb-3">
                      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                        <Search className={`h-4 w-4 ${isSearching ? 'text-rose-500 animate-spin' : 'text-slate-400'}`} />
                      </div>
                      <input
                        type="text"
                        placeholder="Search for your city or area..."
                        className="w-full pl-10 pr-24 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-rose-500 outline-none transition-all"
                        value={mapSearch}
                        onChange={(e) => setMapSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleMapSearch(e)}
                      />
                      <button
                        type="button"
                        onClick={handleMapSearch}
                        disabled={isSearching}
                        className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 transition-all flex items-center gap-1.5"
                      >
                        Find <Navigation className="h-3 w-3" />
                      </button>
                    </div>
                    
                    <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-200 relative">
                      <MapContainer center={mapView.center} zoom={mapView.zoom} className="h-full w-full">
                        <MapController center={mapView.center} zoom={mapView.zoom} />
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <LocationMarker 
                          position={{ lat: profile.latitude, lng: profile.longitude }} 
                          setPosition={(pos) => setProfile({ ...profile, latitude: pos.lat, longitude: pos.lng })} 
                        />
                      </MapContainer>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-rose-400" />
                      Search above or click the map to set your organization's exact location.
                    </p>
                  </div>

                  <button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-md shadow-rose-600/20 transition-all">
                    Save Changes
                  </button>
                </form>
              ) : (
                <div className="space-y-6">
                  {profile.ngo_name ? (
                     <>
                      <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Name</p>
                        <p className="text-slate-800 text-lg">{profile.ngo_name}</p>
                      </div>
                      <div className="flex items-center text-slate-600">
                        <MapPin className="h-5 w-5 mr-2 text-rose-500" />
                        <span>{profile.location}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">About Us</p>
                        <p className="text-slate-700 leading-relaxed">{profile.description}</p>
                      </div>
                     </>
                  ) : (
                    <div className="text-center py-10 bg-rose-50 rounded-2xl border border-rose-100">
                      <Building2 className="h-10 w-10 text-rose-300 mx-auto mb-3" />
                      <p className="text-rose-800 font-medium mb-1">Profile Incomplete</p>
                      <p className="text-sm text-rose-600">Please click "Edit Details" to set up your NGO profile.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === "needs" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                  <Plus className="h-5 w-5 mr-2 text-indigo-600" /> Post a Need
                </h2>
                <form onSubmit={handleAddNeed} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Requirement Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Winter Clothes, School Books"
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={newNeed.need_title}
                      onChange={(e) => setNewNeed({ ...newNeed, need_title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Details & Quantity</label>
                    <textarea
                      rows="3"
                      placeholder="Provide specific details about your requirement..."
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      value={newNeed.description}
                      onChange={(e) => setNewNeed({ ...newNeed, description: e.target.value })}
                      required
                    />
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all">
                    Broadcast Need
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 mb-2">
                  <h3 className="font-bold text-slate-800">Your Posted Requirements</h3>
                  <p className="text-sm text-slate-500 mt-1">Donors can see these and choose to fulfill them.</p>
                </div>
                
                <div className="divide-y divide-slate-100">
                  {needs.length > 0 ? (
                    needs.map((need) => (
                      <div key={need.id} className="p-6 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-lg font-bold text-slate-800">{need.need_title}</h4>
                          <span className="text-xs text-slate-400">{new Date(need.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-slate-600 text-sm mb-3">{need.description}</p>
                        <div className="flex space-x-2">
                           {/* Add edit/delete buttons if needed later */}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-12 text-center text-slate-500">
                      <Plus className="h-12 w-12 mx-auto mb-3 text-slate-200" />
                      <p className="text-base font-medium text-slate-700">No requirements posted yet</p>
                      <p className="text-sm mt-1">Use the form to add your first need.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "donations" && (
            <div className="space-y-8">
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                  <CircleDollarSign className="h-5 w-5 mr-2 text-emerald-600" /> Monetary Donations
                </h2>
                <div className="divide-y divide-slate-100">
                  {donations.moneyDonations?.map((d) => (
                    <div key={d.id} className="py-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-800">{d.donor_name} <span className="text-sm font-normal text-slate-500">({d.donor_email})</span></p>
                        <div className="flex items-center text-xs text-slate-500 mt-1 space-x-3">
                          <span className="flex items-center"><Clock className="h-3 w-3 mr-1"/> {new Date(d.created_at).toLocaleDateString()}</span>
                          <span className="flex items-center text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"><CheckCircle2 className="h-3 w-3 mr-1"/> {d.payment_status}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-bold text-emerald-600">₹{d.amount}</span>
                        <p className="text-xs text-slate-400 mt-1">TXN: {d.transaction_id}</p>
                      </div>
                    </div>
                  ))}
                  {donations.moneyDonations?.length === 0 && <p className="text-slate-500">No monetary donations received yet.</p>}
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                  <PackageOpen className="h-5 w-5 mr-2 text-amber-600" /> Item Donations
                </h2>
                <div className="divide-y divide-slate-100">
                  {donations.itemDonations?.map((d) => (
                    <div key={d.id} className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <p className="font-bold text-slate-800 text-lg">{d.item_name}</p>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            d.status === 'received' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                            d.status === 'rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' : 
                            'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                            {d.status || 'pending'}
                          </span>
                        </div>
                        <p className="text-slate-600 font-medium">{d.quantity} units requested by {d.donor_name}</p>
                        <p className="text-sm text-slate-500 mt-2 italic">"{d.description}"</p>
                        <p className="text-[10px] text-slate-400 mt-3 flex items-center">
                          <Clock className="h-3 w-3 mr-1" /> {new Date(d.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      
                      {(!d.status || d.status === 'pending') && (
                        <div className="flex items-center space-x-2">
                          <button 
                            onClick={() => handleUpdateDonationStatus(d.id, 'received')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm shadow-emerald-600/10 flex items-center space-x-1"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Accept</span>
                          </button>
                          <button 
                            onClick={() => handleUpdateDonationStatus(d.id, 'rejected')}
                            className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-100 px-4 py-2 rounded-xl text-sm font-bold transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {donations.itemDonations?.length === 0 && (
                    <div className="text-center py-10 text-slate-400 italic">No item donations received yet.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default NGODashboard;
