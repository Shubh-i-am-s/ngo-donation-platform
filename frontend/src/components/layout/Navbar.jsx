import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { HeartHandshake, LogOut, User } from "lucide-react";
import NotificationDropdown from "../NotificationDropdown";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2 text-indigo-600">
            <HeartHandshake className="h-8 w-8" />
            <span className="font-bold text-xl tracking-tight">SamajSeva</span>
          </Link>
          
          <div className="flex items-center space-x-6">
            <Link to="/ngos" className="text-slate-600 hover:text-indigo-600 font-medium transition-colors">
              NGOs
            </Link>
            
            {user ? (
              <div className="flex items-center space-x-4">
                <NotificationDropdown />
                <Link
                  to={
                    user.role === "admin"
                      ? "/admin/dashboard"
                      : user.role === "ngo"
                      ? "/ngo/dashboard"
                      : "/donor/dashboard"
                  }
                  className="text-slate-600 hover:text-indigo-600 font-medium transition-colors flex items-center space-x-1"
                >
                  <User className="h-5 w-5" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-md shadow-rose-500/20 flex items-center space-x-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/role-selection"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg font-medium transition-all shadow-md shadow-indigo-600/20"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
