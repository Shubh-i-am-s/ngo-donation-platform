import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { UserPlus, ArrowLeft, Mail, Lock, User } from "lucide-react";

const Register = () => {
  const { role } = useParams(); // 'donor' or 'ngo'
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await register({ ...formData, role });
      
      // Redirect based on role
      if (res.role === "ngo") {
        navigate("/ngo/dashboard");
      } else {
        navigate("/donor/dashboard");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex justify-center items-center bg-slate-50 relative overflow-hidden px-4">
      {/* Background blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-rose-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

      <div className="bg-white/70 backdrop-blur-xl border border-white p-8 rounded-3xl shadow-xl w-full max-w-md relative z-10 transition-all duration-300 hover:shadow-2xl">
        <button
          onClick={() => navigate("/role-selection")}
          className="text-slate-500 hover:text-indigo-600 mb-6 flex items-center space-x-2 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
            <UserPlus className="h-7 w-7" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            Register as {role === "ngo" ? "NGO" : "Donor"}
          </h2>
          <p className="text-slate-500 mt-2">Create your account to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <User className="absolute top-3.5 left-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              name="name"
              placeholder={role === "ngo" ? "Institution/User Name" : "Full Name"}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              onChange={handleChange}
              required
            />
          </div>

          <div className="relative">
            <Mail className="absolute top-3.5 left-3.5 h-5 w-5 text-slate-400" />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              onChange={handleChange}
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute top-3.5 left-3.5 h-5 w-5 text-slate-400" />
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-300 transform hover:-translate-y-0.5 mt-2"
          >
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
