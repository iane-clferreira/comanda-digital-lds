import { useState } from "react";
import { ChefHat, Clock, RefreshCw } from "lucide-react";
import { Modal } from "../../components/Modal/Modal";
import { PageHeader } from "../../components/PageHeader/PageHeader";
import { useToast } from "../../contexts/toast";
import { useAgora, usePolling } from "../../hooks/usePolling";
import { comandaService } from "../../Services/comandaService";
import type { PedidoCozinha, StatusPedido } from "../../types/comanda";
import { formatarHora, formatarMesa, mensagemErro, minutosDesde } from "../../utils/format";
import styles from "./Cozinha.module.css";

// Pedidos acima deste tempo de espera ganham destaque
const MINUTOS_ALERTA = 15;

const COLUNAS: Array<{
  status: StatusPedido;
  titulo: string;
  descricao: string;
  acao?: { rotulo: string; proximo: StatusPedido; classe: string };
}> = [
  {
    status: "PENDENTE",
    titulo: "Na fila",
    descricao: "Aguardando início do preparo",
    acao: { rotulo: "Iniciar preparo", proximo: "EM_PREPARACAO", classe: "btn-primary" },
  },
  {
    status: "EM_PREPARACAO",
    titulo: "Em preparo",
    descricao: "Sendo preparados agora",
    acao: { rotulo: "Marcar como pronto", proximo: "PRONTO", classe: "btn-success" },
  },
  {
    status: "PRONTO",
    titulo: "Prontos",
    descricao: "Aguardando o garçom servir",
    acao: { rotulo: "Marcar como servido", proximo: "ENTREGUE", classe: "btn-secondary" },
  },
];

export function Cozinha() {
  const { mostrar } = useToast();
  const agora = useAgora(15000);
  const [pedidos, setPedidos] = useState<PedidoCozinha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null);
  const [atualizando, setAtualizando] = useState<string | null>(null);
  const [paraCancelar, setParaCancelar] = useState<PedidoCozinha | null>(null);

  async function carregar() {
    try {
      setPedidos(await comandaService.listarPedidosCozinha());
      setAtualizadoEm(new Date());
    } catch (err) {
      mostrar(mensagemErro(err, "Erro ao carregar os pedidos."), "erro");
    } finally {
      setCarregando(false);
    }
  }

  usePolling(carregar, 10000);

  async function mudarStatus(pedido: PedidoCozinha, status: StatusPedido) {
    setAtualizando(pedido.id);
    try {
      await comandaService.atualizarStatusPedido(pedido.id, status);
      await carregar();
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível atualizar o pedido."), "erro");
    } finally {
      setAtualizando(null);
    }
  }

  async function confirmarCancelamento() {
    if (!paraCancelar) return;
    await mudarStatus(paraCancelar, "CANCELADO");
    mostrar(`Pedido da ${formatarMesa(paraCancelar.comanda.mesa.numero)} cancelado.`, "info");
    setParaCancelar(null);
  }

  return (
    <>
      <PageHeader
        titulo="Cozinha"
        descricao={
          atualizadoEm
            ? `Atualização automática a cada 10s · última às ${atualizadoEm.toLocaleTimeString("pt-BR")}`
            : "Painel de produção"
        }
        acoes={
          <button type="button" className="btn btn-secondary" onClick={() => void carregar()}>
            <RefreshCw size={16} />
            Atualizar
          </button>
        }
      />

      {carregando ? (
        <div className="empty-state">Carregando pedidos...</div>
      ) : (
        <div className={styles.board}>
          {COLUNAS.map((coluna) => {
            const lista = pedidos.filter((p) => p.status === coluna.status);
            return (
              <section key={coluna.status} className={styles.coluna}>
                <header className={styles.colunaHeader}>
                  <div>
                    <h2>{coluna.titulo}</h2>
                    <span>{coluna.descricao}</span>
                  </div>
                  <span className={styles.contador}>{lista.length}</span>
                </header>

                {lista.length === 0 ? (
                  <div className={styles.vazio}>
                    <ChefHat size={24} />
                    Nenhum pedido aqui
                  </div>
                ) : (
                  lista.map((pedido) => {
                    const espera = minutosDesde(pedido.criadoEm, agora);
                    const atrasado = coluna.status !== "PRONTO" && espera >= MINUTOS_ALERTA;
                    const acao = coluna.acao;
                    return (
                      <article
                        key={pedido.id}
                        className={`card ${styles.ticket} ${atrasado ? styles.atrasado : ""}`}
                      >
                        <header className={styles.ticketHeader}>
                          <strong>{formatarMesa(pedido.comanda.mesa.numero)}</strong>
                          <span className={styles.tempo}>
                            <Clock size={14} />
                            {formatarHora(pedido.criadoEm)} · {espera} min
                          </span>
                        </header>

                        <ul className={styles.itens}>
                          {pedido.itens.map((item) => (
                            <li key={item.id}>
                              <span className={styles.qtd}>{item.quantidade}x</span>
                              <div>
                                <span>{item.produto?.nome ?? "Item"}</span>
                                {item.observacao && (
                                  <span className={styles.obs}>{item.observacao}</span>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>

                        {pedido.observacao && (
                          <p className={styles.obsPedido}>{pedido.observacao}</p>
                        )}

                        {acao && (
                          <div className={styles.ticketAcoes}>
                            {coluna.status === "PENDENTE" && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setParaCancelar(pedido)}
                              >
                                Cancelar
                              </button>
                            )}
                            <button
                              type="button"
                              className={`btn btn-sm ${acao.classe}`}
                              disabled={atualizando === pedido.id}
                              onClick={() => void mudarStatus(pedido, acao.proximo)}
                            >
                              {acao.rotulo}
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      )}

      {paraCancelar && (
        <Modal
          titulo="Cancelar pedido?"
          descricao={`O pedido da ${formatarMesa(paraCancelar.comanda.mesa.numero)} será cancelado e não entrará na conta.`}
          onClose={() => setParaCancelar(null)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setParaCancelar(null)}>
                Voltar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={atualizando === paraCancelar.id}
                onClick={() => void confirmarCancelamento()}
              >
                Cancelar pedido
              </button>
            </>
          }
        />
      )}
    </>
  );
}
