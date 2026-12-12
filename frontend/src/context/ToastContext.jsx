// Import React Context, state, and useCallback to show temporary popup notifications anywhere in the app.
import { createContext, useContext, useState, useCallback } from 'react';
// Import icons for success and error toast messages.
import { CheckCircle2, AlertCircle } from 'lucide-react';

const ToastContext = createContext(null);

/**
 * ToastProvider wraps the entire app in App.jsx and renders floating notification banners
 * when any page or component calls `showToast('success' | 'error', 'message')`.
 */
export const ToastProvider = ({ children }) => {
  // Array of currently visible toast objects: { id, type, text }.
  const [toasts, setToasts] = useState([]);

  /**
   * Adds a new notification to the toast stack and schedules its automatic removal after 3.2 seconds.
   * Wrapped in useCallback so pages listing `showToast` in a useEffect dependency array do not re-fetch repeatedly.
   */
  const showToast = useCallback((type, text) => {
    // Generate a unique ID so the setTimeout callback removes only this specific notification.
    const id = Date.now() + Math.random();
    // Keep at most the latest 3 messages on screen so notifications never stack off the viewport.
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Render the floating toast container only when there is at least one active message. */}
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

/**
 * Custom hook giving any page or component access to `showToast(type, text)`.
 */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};
