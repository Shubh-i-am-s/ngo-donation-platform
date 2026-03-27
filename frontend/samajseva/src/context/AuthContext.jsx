import { createContext, useState, useEffect, useContext } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          // Verify token is still valid (optional, but good for security)
          const parsedUser = JSON.parse(storedUser);
          const res = await api.get("/auth/profile", {
            headers: { Authorization: `Bearer ${parsedUser.token}` },
          });
          setUser({ ...res.data, token: parsedUser.token });
        } catch (error) {
          console.error("Token verification failed", error);
          localStorage.removeItem("user");
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkUser();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      toast.success("Logged in successfully!");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const res = await api.post("/auth/register", userData);
      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      toast.success("Registered successfully!");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
