import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

interface PageHeaderProps {
  titulo: ReactNode;
  descricao?: ReactNode;
  acima?: ReactNode;
  acoes?: ReactNode;
}

export function PageHeader({ titulo, descricao, acima, acoes }: PageHeaderProps) {
  return (
    <div className={styles.pageHeader}>
      <div className={styles.texto}>
        {acima}
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className={styles.acoes}>{acoes}</div>}
    </div>
  );
}
