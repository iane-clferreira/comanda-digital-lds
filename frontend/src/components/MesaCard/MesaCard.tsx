import styles from './MesaCard.module.css';
import { type MesaData } from "../../types/mesa";

interface MesaCardProps {
  mesa: MesaData;
  onClick: (mesa: MesaData) => void;
}

export function MesaCard({ mesa, onClick }: MesaCardProps) {
  const isAvailable = mesa.status === 'DISPONIVEL';

  return (
    <div className={styles.card} onClick={() => onClick(mesa)}>
      <div className={styles.header}>
        <span className={styles.title}>Mesa {String(mesa.numero).padStart(2, '0')}</span>
        <span className={`${styles.badge} ${isAvailable ? styles.badgeAvailable : styles.badgeBusy}`}>
          {mesa.status}
        </span>
      </div>

      <div className={styles.body}>
        {isAvailable ? (
          <>
            <span className={styles.subtitle}>Pronta para receber</span>
            <span className={styles.subtitle}>Limpa e pronta</span>
          </>
        ) : (
          <>
            <span className={styles.subtitle}>Conta Ativa</span>
            <span className={styles.totalValue}>
              R$ {mesa.total ? mesa.total.toFixed(2).replace('.', ',') : '0,00'}
            </span>
          </>
        )}
      </div>

      <div className={styles.footer}>
        <span>{isAvailable ? 'Livre' : mesa.garcom || 'Atendimento'}</span>
      </div>
    </div>
  );
}