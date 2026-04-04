import { Link } from "react-router-dom";
import { Heart, Globe, Users, Map } from "lucide-react";
import NGOMap from "../components/map/NGOMap";

const Home = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center px-4 relative overflow-hidden bg-slate-50">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-rose-50 opacity-70"></div>
      
      {/* Background blobs for modern look */}
      <div className="absolute top-20 -left-20 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob"></div>
      <div className="absolute top-20 -right-20 w-72 h-72 bg-rose-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-20 left-1/2 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 text-center max-w-4xl mx-auto mb-16 px-4">
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
          Bridge the Gap Between <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-500">Need and Help</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-600 mb-10 leading-relaxed font-light max-w-2xl mx-auto">
          Join SamajSeva to donate money or items to verified NGOs. Make a difference in someone's life today. Let's create a better world together.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            to="/role-selection"
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 hover:-translate-y-1 transition-all duration-300 text-lg flex items-center justify-center space-x-2"
          >
            <span>Start Donating</span>
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            to="/ngos"
            className="w-full sm:w-auto px-8 py-4 bg-white text-indigo-600 font-semibold rounded-2xl shadow-lg shadow-slate-200/50 hover:bg-slate-50 hover:-translate-y-1 transition-all duration-300 border border-slate-100 text-lg flex items-center justify-center space-x-2"
          >
            <span>Explore NGOs</span>
            <Globe className="h-5 w-5" />
          </Link>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto w-full px-4 mb-20">
        {[
          { icon: Heart, title: "Donate Items or Money", desc: "Choose how you want to help and contribute easily." },
          { icon: Users, title: "Verified NGOs Only", desc: "Every NGO on our platform is strictly verified by admins." },
          { icon: Globe, title: "Track Your Impact", desc: "See where your donations go and the difference they make." }
        ].map((feature, idx) => (
          <div key={idx} className="bg-white/60 backdrop-blur-xl p-8 rounded-3xl border border-white/50 shadow-xl hover:shadow-2xl transition-all duration-300 group">
            <div className="h-14 w-14 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <feature.icon className="h-7 w-7 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-3">{feature.title}</h3>
            <p className="text-slate-600">{feature.desc}</p>
          </div>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 mb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4 flex items-center justify-center space-x-3">
            <Map className="h-8 w-8 text-indigo-600" />
            <span>Find NGOs Near You</span>
          </h2>
          <p className="text-slate-600 text-lg">Explore the map to see organizations making an impact across the country.</p>
        </div>
        <NGOMap />
      </div>
    </div>
  );
};

export default Home;
