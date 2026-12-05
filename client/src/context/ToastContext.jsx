import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);
const icons = { success: CheckCircle2, error: CircleAlert };

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const timeouts = useRef(new Map());
  const dismiss = useCallback(
    (id) => setItems((current) => current.filter((item) => item.id !== id)),
    [],
  );
  const toast = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setItems((current) => [...current, { id, message, type }]);
      const timeout = window.setTimeout(() => {
        dismiss(id);
        timeouts.current.delete(id);
      }, 4000);
      timeouts.current.set(id, timeout);
    },
    [dismiss],
  );
  useEffect(
    () => () => {
      for (const timeout of timeouts.current.values()) window.clearTimeout(timeout);
    },
    [],
  );
  const value = useMemo(() => ({ toast }), [toast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="false">
        {items.map((item) => {
          const Icon = icons[item.type] || icons.success;
          return (
            <div className={`toast toast-${item.type}`} key={item.id} role="status">
              <Icon size={19} />
              <span>{item.message}</span>
              <button
                className="icon-button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider.');
  return value.toast;
}
