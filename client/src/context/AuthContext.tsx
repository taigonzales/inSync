import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import api from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";
import type { User } from "@insync/shared";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchUser() {
    try {
      const res = await api.get("/users/me");
      setUser(res.data.data);
      connectSocket();
    } catch {
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  }

  function login() {
    window.location.href = "/auth/spotify";
  }

  function logout() {
    localStorage.removeItem("token");
    disconnectSocket();
    setUser(null);
    window.location.href = "/login";
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
