import { createContext, useState, useEffect } from "react";
import API from "../api/axios";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem("user");
    return u ? JSON.parse(u) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      API.get("/auth/me").catch(() => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      });
    }
  }, [token]);

  const signup = async (data) => {
    setLoading(true);
    const res = await API.post("/auth/signup", data);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    setLoading(false);
  };

  const login = async (data) => {
    setLoading(true);
    const res = await API.post("/auth/login", data);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    setLoading(false);
    return res;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const toggleDarkMode = async () => {
    const newMode = !user?.darkMode;
    const updatedUser = { ...user, darkMode: newMode };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, loading, signup, login, logout, toggleDarkMode }}
    >
      {children}
    </AuthContext.Provider>
  );
}

