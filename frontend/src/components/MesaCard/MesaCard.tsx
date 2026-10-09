import { BellRing, Clock, User } from "lucide-react";
import type { Mesa } from "../../types/mesa";
import {
  formatarDuracao,
  formatarMesa,
  formatarMoeda,
  minutosDesde,
  totalPedidos,
} from "../../utils/format";
import styles from "./MesaCard.module.css";

interface MesaCardProps {
  mesa: Mesa;
  agora: number;
  onClick: (mesa: Mesa) => void;
}

export function MesaCard({ mesa, agora, onClick }: MesaCardProps) {
  const comanda = mesa.comandas?.[0];
  const ocupada = mesa.status === "OCUPADA" && comanda;
  const prontos = comanda?.pedidos?.filter((p) => p.status === "PRONTO").length ?? 0;

  return (
    <button
      type="button"
      className={`${styles.card} ${ocupada ? styles.ocupada : styles.disponivel}`}
      onClick={() => onClick(mesa)}
    >
      <div className={styles.header}>
        <span className={styles.title}>{formatarMesa(mesa.numero)}</span>
        <span className={`badge ${ocupada ? "badge-danger" : "badge-success"}`}>
          {ocupada ? "Ocupada" : "Disponível"}
        </span>
      </div>

      {ocupada ? (
        <>
          <div className={styles.body}>
            <span className={styles.label}>Conta ativa</span>
            <span className={`${styles.total} tabular`}>
              {formatarMoeda(totalPedidos(comanda.pedidos))}
            </span>
          </div>

          {prontos > 0 && (
            <span className={styles.alerta}>
              <BellRing size={14} />
              {prontos} {prontos === 1 ? "pedido pronto" : "pedidos prontos"} para servir
            </span>
          )}

          <div className={styles.footer}>
            <span>
              <User size={14} />
              {comanda.abertaPor?.nome ?? "Atendimento"}
            </span>
            <span>
              <Clock size={14} />
              {formatarDuracao(minutosDesde(comanda.abertaEm, agora))}
            </span>
          </div>
        </>
      ) : (
        <>
          <div className={styles.body}>
            <span className={styles.label}>Pronta para receber</span>
            <span className={styles.livre}>Limpa e pronta</span>
          </div>
          <div className={styles.footer}>
            <span className={styles.cta}>Clique para abrir a mesa</span>
          </div>
        </>
      )}
    </button>
  );
}
