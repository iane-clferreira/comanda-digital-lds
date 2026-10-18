import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { ToastContext, type TipoToast } from "./toast";
import styles from "./Toast.module.css";

interface Toast {
  id: number;
  mensagem: string;
  tipo: TipoToast;
}

const ICONES = {
  sucesso: CircleCheck,
  erro: CircleAlert,
  info: Info,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const proximoId = useRef(0);

  const fechar = useCallback((id: number) => {
    setToasts((atuais) => atuais.filter((t) => t.id !== id));
  }, []);

  const mostrar = useCallback(
    (mensagem: string, tipo: TipoToast = "sucesso") => {
      const id = ++proximoId.current;
      setToasts((atuais) => [...atuais, { id, mensagem, tipo }]);
      window.setTimeout(() => fechar(id), 4000);
    },
    [fechar],
  );

  const value = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={`${styles.stack} no-print`} role="status" aria-live="polite">
        {toasts.map((toast) => {
          const Icone = ICONES[toast.tipo];
          return (
            <div key={toast.id} className={`${styles.toast} ${styles[toast.tipo]}`}>
              <Icone size={18} />
              <span>{toast.mensagem}</span>
              <button
                type="button"
                className={styles.close}
                onClick={() => fechar(toast.id)}
                aria-label="Fechar aviso"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
