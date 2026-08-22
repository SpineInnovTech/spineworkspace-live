"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  tenantId: string;
}

interface AuthContextType {
  user: User | null;
  signIn: (role: string) => void;
  signOut: () => void;
}

const DEFAULT_USER: User = {
  id: "usr_sarah_chen",
  name: "Sarah Chen",
  email: "sarah.chen@integratewise.ai",
  role: "VP of Engineering",
  tenantId: "tenant_customer_zero",
};

const AuthContext = createContext<AuthContextType>({
  user: DEFAULT_USER,
  signIn: () => {},
  signOut: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(DEFAULT_USER);

  const signIn = (role: string) => {
    setUser({
      id: "usr_sarah_chen",
      name: "Sarah Chen",
      email: "sarah.chen@integratewise.ai",
      role: role || "Executive Operator",
      tenantId: "tenant_customer_zero",
    });
  };

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
