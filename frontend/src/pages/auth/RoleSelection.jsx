import { useNavigate } from "react-router-dom";
import { User, Building, HeartHandshake } from "lucide-react";

const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center px-4 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 -m-32 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 left-0 -m-32 w-96 h-96 bg-rose-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      
      <div className="relative z-10 w-full max-w-2xl text-center mb-10">
        <HeartHandshake className="h-16 w-16 text-indigo-600 mx-auto mb-6" />
        <h2 className="text-4xl font-extrabold text-slate-800 mb-4 tracking-tight">Join SamajSeva</h2>
        <p className="text-lg text-slate-600">How would you like to contribute to the society today?</p>
      </div>

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
        {/* Donor Card */}
        <div
          onClick={() => navigate("/register/donor")}
          className="group cursor-pointer bg-white/70 backdrop-blur-xl rounded-3xl p-10 shadow-xl border border-white/40 hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-300 transform hover:-translate-y-2 text-center"
        >
          <div className="h-20 w-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-indigo-600 transition-all duration-300">
            <User className="h-10 w-10 text-indigo-600 group-hover:text-white transition-colors" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-indigo-600 transition-colors">I want to Donate</h3>
          <p className="text-slate-600">Register as a Donor to contribute money or items to verified NGOs easily securely.</p>
        </div>

        {/* NGO Card */}
        <div
          onClick={() => navigate("/register/ngo")}
          className="group cursor-pointer bg-white/70 backdrop-blur-xl rounded-3xl p-10 shadow-xl border border-white/40 hover:border-rose-500 hover:shadow-2xl hover:shadow-rose-500/20 transition-all duration-300 transform hover:-translate-y-2 text-center"
        >
          <div className="h-20 w-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-rose-500 transition-all duration-300">
            <Building className="h-10 w-10 text-rose-500 group-hover:text-white transition-colors" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-rose-500 transition-colors">I represent an NGO</h3>
          <p className="text-slate-600">Register your NGO to list needs, track donations, and connect with donors.</p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
