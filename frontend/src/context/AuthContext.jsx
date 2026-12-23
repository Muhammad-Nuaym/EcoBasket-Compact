/*
  Global authentication state using React Context API.

  | Package / Hook | Purpose |
  | createContext  | Creates the shared auth store for all components. |
  | useContext     | Reads auth data inside child components via `useAuth()`. |
  | useState       | Stores the current user, JWT token, and loading status. |
  | useEffect      | Verifies any saved JWT token when the app loads. |
  | authAPI        | Calls backend register, login, and profile endpoints. |
*/
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

// Read the saved user safely from localStorage, clearing it if the JSON is invalid.
const readStoredUser = () => {
  try {
    const savedUser = localStorage.getItem('ecobasket_user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem('ecobasket_user');
    return null;
  }
};

// Provides user info, JWT token, login, register, and logout to child components.
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('ecobasket_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ecobasket_token')));

  // Verify the saved JWT with the backend on startup or whenever the token changes.
  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authAPI.getProfile();
        setUser(res.data.data);
        localStorage.setItem('ecobasket_user', JSON.stringify(res.data.data));
      } catch {
        // Clear saved auth data if the token is expired or invalid.
        localStorage.removeItem('ecobasket_token');
        localStorage.removeItem('ecobasket_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  // Save user details and JWT token in both localStorage and React state.
  const saveSession = (userData, jwtToken) => {
    localStorage.setItem('ecobasket_token', jwtToken);
    localStorage.setItem('ecobasket_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  // Log in an existing user via POST /api/auth/login.
  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { user: userData, token: jwtToken } = res.data.data;
    saveSession(userData, jwtToken);
    return userData;
  };

  // Register a new customer via POST /api/auth/register and sign them in.
  const register = async (name, email, password) => {
    const res = await authAPI.register({ name, email, password });
    const { user: userData, token: jwtToken } = res.data.data;
    saveSession(userData, jwtToken);
    return userData;
  };

  // Clear session data to log the user out.
  const logout = () => {
    localStorage.removeItem('ecobasket_token');
    localStorage.removeItem('ecobasket_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for accessing AuthContext safely inside components.
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
