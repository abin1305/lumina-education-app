import React, { createContext, useContext, useEffect, useState } from "react";
import { UserRole } from '../../types';
// import { useData } from "../context/mockBackendContext";
// const { login } = useData();

interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  // Load user when app starts
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("http://localhost:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const u = data.user;
        if (u) {
          const normalizedRole = (typeof u.role === 'string' && u.role.toUpperCase() === 'ADMIN') ? UserRole.ADMIN : UserRole.STUDENT;
          const userWithRole = { ...u, role: normalizedRole };
          setUser(userWithRole);
          localStorage.setItem("user", JSON.stringify(userWithRole));
        } else {
          setUser(null);
          localStorage.removeItem("user");
        }
      })
      .catch(() => setUser(null));
  }, []);

const login = async (email: string, password: string) => {
  const res = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.error) {
    console.log("LOGIN ERROR:", data.error);
    return false;
  }

  localStorage.setItem("token", data.token);

  // fetch current user with token and normalize role
  const me = await fetch("http://localhost:5000/api/auth/me", {
    headers: { Authorization: `Bearer ${data.token}` }
  });

  const meData = await me.json();
  const u = meData.user;
  if (u) {
    const normalizedRole = (typeof u.role === 'string' && u.role.toUpperCase() === 'ADMIN') ? UserRole.ADMIN : UserRole.STUDENT;
    const userWithRole = { ...u, role: normalizedRole };
    setUser(userWithRole);
    localStorage.setItem("user", JSON.stringify(userWithRole));
  } else {
    setUser(null);
    localStorage.removeItem("user");
  }
  return true;
};



  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    window.location.href = "/#/login";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
