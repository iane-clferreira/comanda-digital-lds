import { useState } from "react";
import type { MesaData } from "../../types/mesa";
import styles from "./ModalAbrirMesa.module.css";

interface ModalAbrirMesaProps {
  mesa: MesaData;
  onConfirm: (mesaId: string, garcom: string) => void;
  onCancel: () => void;
}

export function ModalAbrirMesa({
  mesa,
  onConfirm,
  onCancel,
}: ModalAbrirMesaProps) {
  const [garcom, setGarcom] = useState(() => {
    const usuarioSalvo = localStorage.getItem("@comanda:usuario");
    if (usuarioSalvo) {
      try {
        const parsed = JSON.parse(usuarioSalvo);
        return parsed.nome || "";
      } catch {
        return "";
      }
    }
    return "";
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onConfirm(mesa.id, garcom);
  }

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <h2>Abrir Mesa {String(mesa.numero).padStart(2, "0")}</h2>
          <p>Confirme os dados para iniciar o atendimento desta mesa.</p>
        </header>

        <form onSubmit={handleSubmit} className={styles.body}>
          <div className={styles.field}>
            <label htmlFor="garcom">Garçom Responsável</label>
            <input
              id="garcom"
              type="text"
              value={garcom}
              onChange={(e) => setGarcom(e.target.value)}
              required
            />
          </div>

          <footer className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onCancel}
            >
              Cancelar
            </button>
            <button type="submit" className={styles.confirmButton}>
              Abrir Atendimento
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
