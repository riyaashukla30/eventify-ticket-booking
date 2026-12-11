import { createContext, useContext, useState } from 'react';
import { session } from './api.js';

const AuthContext = createContext(null);

/** Shares the logged-in user with the whole app. */
export function AuthProvider({ children }) {
  const [current, setCurrent] = useState(session.load);

  const login = (data) => {
    session.save(data);
    setCurrent(data);
  };
  const logout = () => {
    session.clear();
    setCurrent(null);
  };

  return <AuthContext.Provider value={{ user: current?.user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
