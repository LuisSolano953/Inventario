import { createContext, useContext, useState, useEffect, useCallback } from 'react';
// import { supabase } from './supabase.js';
const supabase = {};
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('inv_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('inv_user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username, password) => {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id, nombre, username, activo')
      .eq('username', username)
      .eq('password', password)
      .eq('activo', true)
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error('Usuario o contraseña incorrectos');

    setUser(data);
    localStorage.setItem('inv_user', JSON.stringify(data));
    return data;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('inv_user');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
