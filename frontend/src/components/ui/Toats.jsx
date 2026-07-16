import { createContext, useContext, useState, useCallback, useRef } from "react";
import { CheckCircle, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const shownToasts = useRef(new Set());

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((message, type = "info", duration = 5000) => {
    const key = `${type}-${message}`;

    // Evita mostrar el mismo mensaje varias veces seguidas
    if (shownToasts.current.has(key)) return;

    shownToasts.current.add(key);

    const id = Date.now() + Math.random();

    setToasts([
      {
        id,
        message,
        type,
      },
    ]);

    if (duration > 0) {
      setTimeout(() => {
        dismiss(id);
        shownToasts.current.delete(key);
      }, duration);
    }
  }, [dismiss]);

  const toast = {
    success: (msg) => show(msg, "success"),
    error: (msg) => show(msg, "error"),
    info: (msg) => show(msg, "info"),
  };

  const icons = {
    success: <CheckCircle className="w-16 h-16 text-green-500" />,
    error: <XCircle className="w-16 h-16 text-red-500" />,
    info: <Info className="w-16 h-16 text-blue-500" />,
  };

  const titles = {
    success: "Operación exitosa",
    error: "Ha ocurrido un error",
    info: "Información",
  };

  const colors = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {toasts.length > 0 && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="relative w-[420px] max-w-[90%] overflow-hidden rounded-2xl bg-white shadow-2xl animate-scale-in"
            >
              {/* Barra superior */}
              <div className={`h-2 ${colors[t.type]}`} />

              {/* Botón cerrar */}
              <button
                onClick={() => dismiss(t.id)}
                className="absolute top-4 right-4 text-gray-400 transition hover:text-black"
              >
                <X size={22} />
              </button>

              {/* Contenido */}
              <div className="flex flex-col items-center p-8 text-center">
                <div className="mb-5">{icons[t.type]}</div>

                <h2 className="mb-3 text-2xl font-bold">
                  {titles[t.type]}
                </h2>

                <p className="text-gray-600 text-base">
                  {t.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);

  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return ctx;
}
