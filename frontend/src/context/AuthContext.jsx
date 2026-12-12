// Import React Context and hooks used to store and verify the user's login session across the app.
import { createContext, useContext, useState, useEffect } from 'react';
// Import authAPI helpers (register, login, getProfile) from frontend/src/services/api.js.
import { authAPI } from '../services/api';

// AuthContext shares user identity, role checks, and login/logout actions across all pages
// without needing to pass user props manually down through every component.
const AuthContext = createContext(null);

/**
 * Reads the saved user object safely from browser localStorage.
 * If localStorage contains invalid JSON, removes the broken value and returns null so the app does not crash.
 */
const readStoredUser = () => {
  try {
    const savedUser = localStorage.getItem('ecobasket_user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem('ecobasket_user');
    return null;
  }
};

/**
 * AuthProvider wraps the application in App.jsx and provides authentication state to all child components.
 * Prop `children`: the nested React components inside AuthProvider.
 */
export const AuthProvider = ({ children }) => {
  // Initialize `user` from localStorage so the UI immediately remembers who was signed in after a refresh.
  const [user, setUser] = useState(readStoredUser);
  // Store the signed JWT string; Axios in api.js reads this same key to send `Authorization: Bearer <token>`.
  const [token, setToken] = useState(() => localStorage.getItem('ecobasket_token'));
  // While a saved token is being verified with GET /api/auth/profile, `loading` stays true so ProtectedRoute waits.
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ecobasket_token')));

  // Side effect: runs on startup and whenever `token` changes to verify that the saved JWT is still valid.
  useEffect(() => {
    const verifySession = async () => {
      // If no token exists, the visitor is a guest, so stop waiting immediately.
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        // Call GET /api/auth/profile; backend `protect` middleware validates the JWT and returns fresh user info.
        const res = await authAPI.getProfile();
        setUser(res.data.data);
        localStorage.setItem('ecobasket_user', JSON.stringify(res.data.data));
      } catch {
        // If the backend rejects the token (expired or tampered), clear localStorage and log the user out.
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

  /**
   * Saves both the JWT and public user profile in localStorage and React state after login or registration.
   */
  const saveSession = (userData, jwtToken) => {
    localStorage.setItem('ecobasket_token', jwtToken);
    localStorage.setItem('ecobasket_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  /**
   * Sends email and password to POST /api/auth/login, stores the session, and returns the user object.
   * Called by LoginPage.jsx.
   */
  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { user: userData, token: jwtToken } = res.data.data;
    saveSession(userData, jwtToken);
    return userData;
  };

  /**
   * Sends name, email, and password to POST /api/auth/register, logs the new customer in, and returns the user object.
   * Called by RegisterPage.jsx.
   */
  const register = async (name, email, password) => {
    const res = await authAPI.register({ name, email, password });
    const { user: userData, token: jwtToken } = res.data.data;
    saveSession(userData, jwtToken);
    return userData;
  };

  /**
   * Clears saved authentication data from localStorage and React state, logging the user out.
   * Called by Navbar.jsx and ProfilePage.jsx.
   */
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
        // Computed boolean helpers so components can check login status or admin role cleanly.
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

/**
 * Custom hook giving any component quick access to AuthContext (and catching accidental use outside AuthProvider).
 */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
