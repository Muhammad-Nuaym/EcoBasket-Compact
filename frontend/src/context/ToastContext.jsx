/*
  Global popup notification (toast) system using React Context API.

  | Package / Hook | Purpose |
  | createContext  | Creates the shared toast notification context. |
  | useState       | Tracks currently visible popup messages. |
  | useCallback    | Keeps `showToast` stable for effect dependencies. |
  | lucide-react   | Provides success and error status icons. |
*/
import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

const ToastContext = createContext(null);

// Renders floating success/error banners triggered via showToast(type, text).
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  // Add a message (keeping at most 3 visible) and auto-remove it after 3.2 seconds.
  const showToast = useCallback((type, text) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Show the floating toast stack only when at least one message is active. */}
      {toasts.length > 0 && (
        <div className="toast-container" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`toast-item ${t.type === 'error' ? 'toast-error' : 'toast-success'}`}
            >
              {t.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
};

// Custom hook for showing popup notifications from any component.
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
