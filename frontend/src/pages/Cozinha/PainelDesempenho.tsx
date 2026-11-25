import { Activity, Flame, Hourglass, Timer, Trophy } from "lucide-react";
import type { EstatisticasCozinha, PedidoCozinha } from "../../types/comanda";
import { formatarMesa } from "../../utils/format";
import styles from "./Cozinha.module.css";

interface PainelDesempenhoProps {
  estatisticas: EstatisticasCozinha | null;
  emProducao: PedidoCozinha[];
  limiteMinutos: number;
}

export function PainelDesempenho({ estatisticas, emProducao, limiteMinutos }: PainelDesempenhoProps) {
  // Mesas com mais itens na fila ou em preparo neste momento
  const itensPorMesa = new Map<number, number>();
  for (const pedido of emProducao) {
    const qtd = pedido.itens.reduce((acc, i) => acc + i.quantidade, 0);
    const mesa = pedido.comanda.mesa.numero;
    itensPorMesa.set(mesa, (itensPorMesa.get(mesa) ?? 0) + qtd);
  }
  const demanda = [...itensPorMesa.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2);

  const tempoMedio = estatisticas?.tempoMedioPreparo ?? null;
  const dentroDoLimite = tempoMedio !== null && tempoMedio <= limiteMinutos;
  const concluidos = estatisticas?.concluidosHoje ?? 0;
  const totalHoje = estatisticas?.pedidosHoje ?? 0;
  const progresso = totalHoje ? Math.round((concluidos / totalHoje) * 100) : 0;
  const maxQtd = estatisticas?.maisPedidos[0]?.quantidade ?? 0;

  return (
    <aside className={styles.desempenho} aria-label="Desempenho do atendimento">
      <h2 className={styles.desempenhoTitulo}>Desempenho do atendimento</h2>

      <div className={`card ${styles.metrica}`}>
        <span className={styles.metricaRotulo}>
          <Timer size={14} /> Tempo médio de preparo
        </span>
        {tempoMedio === null ? (
          <>
            <strong className={styles.metricaValor}>—</strong>
            <small>Nenhum pedido concluído hoje</small>
          </>
        ) : (
          <>
            <strong
              className={`${styles.metricaValor} ${dentroDoLimite ? styles.verde : styles.vermelho}`}
            >
              {tempoMedio} min
            </strong>
            <small>
              {dentroDoLimite ? "Abaixo" : "Acima"} do limite de {limiteMinutos} minutos
            </small>
          </>
        )}
      </div>

      <div className={`card ${styles.metrica}`}>
        <span className={styles.metricaRotulo}>
          <Hourglass size={14} /> Espera média na fila
        </span>
        <strong className={styles.metricaValor}>
          {estatisticas?.tempoMedioFila == null ? "—" : `${estatisticas.tempoMedioFila} min`}
        </strong>
        <small>Do envio do pedido até o início do preparo</small>
      </div>

      <div className={`card ${styles.metrica}`}>
        <span className={styles.metricaRotulo}>
          <Flame size={14} /> Maior demanda agora
        </span>
        {demanda.length === 0 ? (
          <>
            <strong className={styles.metricaValor}>—</strong>
            <small>Nenhum pedido em produção</small>
          </>
        ) : (
          <>
            <strong className={`${styles.metricaValor} ${styles.laranja}`}>
              {formatarMesa(demanda[0][0])}
            </strong>
            <small>
              {demanda[0][1]} {demanda[0][1] === 1 ? "item" : "itens"} em produção
              {demanda[1] && ` · em seguida ${formatarMesa(demanda[1][0])} (${demanda[1][1]})`}
            </small>
          </>
        )}
      </div>

      <div className={`card ${styles.metrica}`}>
        <span className={styles.metricaRotulo}>
          <Activity size={14} /> Pedidos de hoje
        </span>
        <strong className={styles.metricaValor}>
          {concluidos}
          <span className={styles.metricaTotal}> / {totalHoje} concluídos</span>
        </strong>
        <div
          className={styles.barra}
          role="progressbar"
          aria-valuenow={progresso}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Pedidos concluídos hoje"
        >
          <span style={{ width: `${progresso}%` }} />
        </div>
        {(estatisticas?.canceladosHoje ?? 0) > 0 && (
          <small>
            {estatisticas!.canceladosHoje}{" "}
            {estatisticas!.canceladosHoje === 1 ? "cancelado" : "cancelados"}
          </small>
        )}
      </div>

      <div className={`card ${styles.metrica}`}>
        <span className={styles.metricaRotulo}>
          <Trophy size={14} /> Mais pedidos hoje
        </span>
        {!estatisticas || estatisticas.maisPedidos.length === 0 ? (
          <small>Nenhum pedido registrado hoje</small>
        ) : (
          <ol className={styles.ranking}>
            {estatisticas.maisPedidos.map((item) => (
              <li key={item.produtoId}>
                <div>
                  <span>{item.nome}</span>
                  <strong className="tabular">{item.quantidade}</strong>
                </div>
                <span className={styles.rankingBarra}>
                  <span style={{ width: `${(item.quantidade / maxQtd) * 100}%` }} />
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}
