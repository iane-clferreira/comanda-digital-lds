import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import styles from "./Modal.module.css";

interface ModalProps {
  titulo: string;
  descricao?: ReactNode;
  children?: ReactNode;
  acoes?: ReactNode;
  largura?: number;
  onClose: () => void;
}

export function Modal({
  titulo,
  descricao,
  children,
  acoes,
  largura = 440,
  onClose,
}: ModalProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className={`${styles.overlay} no-print`} onClick={onClose}>
      <div
        className={styles.modal}
        style={{ maxWidth: largura }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <h2 id="modal-titulo">{titulo}</h2>
            {descricao && <p>{descricao}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>

        {children && <div className={styles.body}>{children}</div>}

        {acoes && <footer className={styles.actions}>{acoes}</footer>}
      </div>
    </div>
  );
}
