import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, Plus, Printer, Receipt, ShoppingBag, User } from "lucide-react";
import { Modal } from "../../components/Modal/Modal";
import { PageHeader } from "../../components/PageHeader/PageHeader";
import { useToast } from "../../contexts/toast";
import { useAgora, usePolling } from "../../hooks/usePolling";
import { comandaService } from "../../Services/comandaService";
import {
  CLASSE_STATUS_PEDIDO,
  ROTULO_STATUS_PEDIDO,
  type Comanda as ComandaModel,
  type Pedido,
} from "../../types/comanda";
import {
  formatarDuracao,
  formatarHora,
  formatarMesa,
  formatarMoeda,
  mensagemErro,
  minutosDesde,
  totalPedidos,
} from "../../utils/format";
import styles from "./Comanda.module.css";

function subtotalPedido(pedido: Pedido) {
  return pedido.itens.reduce((acc, i) => acc + i.quantidade * Number(i.precoUnitario), 0);
}

export function Comanda() {
  const { comandaId = "" } = useParams();
  const navigate = useNavigate();
  const { mostrar } = useToast();
  const agora = useAgora();

  const [comanda, setComanda] = useState<ComandaModel | null>(null);
  const [erro, setErro] = useState("");
  const [confirmarFechamento, setConfirmarFechamento] = useState(false);
  const [processando, setProcessando] = useState(false);

  async function carregar() {
    try {
      setComanda(await comandaService.buscarComanda(comandaId));
    } catch (err) {
      setErro(mensagemErro(err, "Não foi possível carregar a comanda."));
    }
  }

  usePolling(carregar, 15000);

  if (erro && !comanda) {
    return (
      <div className="empty-state card">
        <Receipt size={32} />
        <strong>{erro}</strong>
        <Link to="/mesas" className="btn btn-secondary">
          Voltar ao salão
        </Link>
      </div>
    );
  }

  if (!comanda) {
    return <div className="empty-state">Carregando comanda...</div>;
  }

  const aberta = comanda.status === "ABERTA";
  const pedidos = comanda.pedidos ?? [];
  const pedidosValidos = pedidos.filter((p) => p.status !== "CANCELADO");
  const total = totalPedidos(pedidos);
  const totalItens = pedidosValidos.reduce(
    (acc, p) => acc + p.itens.reduce((s, i) => s + i.quantidade, 0),
    0,
  );
  const pendentesEntrega = pedidosValidos.filter((p) => p.status !== "ENTREGUE").length;
  const numeroMesa = comanda.mesa?.numero ?? 0;

  async function marcarEntregue(pedido: Pedido) {
    try {
      await comandaService.atualizarStatusPedido(pedido.id, "ENTREGUE");
      mostrar("Pedido marcado como entregue.");
      await carregar();
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível atualizar o pedido."), "erro");
    }
  }

  async function handleFechar() {
    setProcessando(true);
    try {
      await comandaService.fecharComanda(comandaId);
      mostrar(`Conta da ${formatarMesa(numeroMesa)} encerrada. Mesa liberada.`);
      navigate("/mesas");
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível encerrar a conta."), "erro");
      setProcessando(false);
      setConfirmarFechamento(false);
    }
  }

  return (
    <>
      <PageHeader
        acima={
          <Link to="/mesas" className={`${styles.voltar} no-print`}>
            <ArrowLeft size={16} />
            Voltar ao salão
          </Link>
        }
        titulo={
          <>
            {formatarMesa(numeroMesa)}
            <span className={`badge ${aberta ? "badge-danger" : "badge-neutral"}`}>
              {aberta ? "Ocupada" : "Conta encerrada"}
            </span>
          </>
        }
        descricao={
          <span className={styles.meta}>
            <span>
              <User size={14} /> {comanda.abertaPor?.nome ?? "—"}
            </span>
            <span>
              <Clock size={14} /> Aberta às {formatarHora(comanda.abertaEm)}
            </span>
          </span>
        }
      />

      <div className={styles.layout}>
        <div className={styles.coluna}>
          <section className={styles.stats}>
            <div className="card">
              <span>Tempo de sessão</span>
              <strong className="tabular">
                {aberta
                  ? formatarDuracao(minutosDesde(comanda.abertaEm, agora))
                  : formatarDuracao(
                      minutosDesde(comanda.abertaEm, new Date(comanda.fechadaEm ?? agora).getTime()),
                    )}
              </strong>
            </div>
            <div className="card">
              <span>Itens pedidos</span>
              <strong className="tabular">{totalItens}</strong>
            </div>
            <div className="card">
              <span>Aguardando entrega</span>
              <strong className={`tabular ${pendentesEntrega ? styles.destaque : ""}`}>
                {pendentesEntrega}
              </strong>
            </div>
          </section>

          <div className={styles.secaoTitulo}>
            <h2>Extrato do pedido</h2>
            <span className="muted">
              {pedidos.length} {pedidos.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {pedidos.length === 0 ? (
            <div className="empty-state card">
              <ShoppingBag size={32} />
              <strong>Nenhum item lançado ainda</strong>
              <span>Adicione itens do cardápio para enviar o primeiro pedido à cozinha.</span>
              {aberta && (
                <Link to="cardapio" className="btn btn-primary no-print">
                  <Plus size={16} /> Adicionar itens
                </Link>
              )}
            </div>
          ) : (
            <div className={styles.pedidos}>
              {pedidos.map((pedido, indice) => {
                const cancelado = pedido.status === "CANCELADO";
                return (
                  <article
                    key={pedido.id}
                    className={`card ${styles.pedido} ${cancelado ? styles.cancelado : ""}`}
                  >
                    <header className={styles.pedidoHeader}>
                      <div>
                        <strong>Pedido #{indice + 1}</strong>
                        <span className="muted"> · {formatarHora(pedido.criadoEm)}</span>
                      </div>
                      <div className={styles.pedidoAcoes}>
                        <span className={`badge ${CLASSE_STATUS_PEDIDO[pedido.status]}`}>
                          {ROTULO_STATUS_PEDIDO[pedido.status]}
                        </span>
                        {aberta && pedido.status === "PRONTO" && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm no-print"
                            onClick={() => void marcarEntregue(pedido)}
                          >
                            <Check size={14} /> Marcar entregue
                          </button>
                        )}
                      </div>
                    </header>

                    <ul className={styles.itens}>
                      {pedido.itens.map((item) => (
                        <li key={item.id}>
                          <span className={styles.qtd}>{item.quantidade}x</span>
                          <div className={styles.itemInfo}>
                            <span className={styles.itemNome}>
                              {item.produto?.nome ?? "Item do pedido"}
                            </span>
                            <span className="muted">
                              Unid. {formatarMoeda(item.precoUnitario)}
                            </span>
                            {item.observacao && (
                              <span className={styles.obs}>Obs: {item.observacao}</span>
                            )}
                          </div>
                          <span className={`${styles.itemTotal} tabular`}>
                            {formatarMoeda(item.quantidade * Number(item.precoUnitario))}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {pedido.observacao && (
                      <p className={styles.obsPedido}>Observação do pedido: {pedido.observacao}</p>
                    )}

                    <footer className={styles.pedidoFooter}>
                      <span>Subtotal</span>
                      <strong className="tabular">{formatarMoeda(subtotalPedido(pedido))}</strong>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className={styles.lateral}>
          <div className={`card ${styles.resumo}`}>
            <h3>Resumo da conta</h3>
            <dl>
              <div>
                <dt>Pedidos</dt>
                <dd className="tabular">{pedidosValidos.length}</dd>
              </div>
              <div>
                <dt>Itens</dt>
                <dd className="tabular">{totalItens}</dd>
              </div>
            </dl>
            <div className={styles.total}>
              <span>Valor total</span>
              <strong className="tabular">{formatarMoeda(total)}</strong>
            </div>

            {aberta ? (
              <div className={`${styles.botoes} no-print`}>
                <Link to="cardapio" className="btn btn-primary btn-lg btn-block">
                  <Plus size={18} /> Adicionar itens
                </Link>
                <div className={styles.botoesSecundarios}>
                  <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                    <Printer size={16} /> Imprimir
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline"
                    onClick={() => setConfirmarFechamento(true)}
                  >
                    <Receipt size={16} /> Encerrar conta
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-block no-print"
                onClick={() => window.print()}
              >
                <Printer size={16} /> Imprimir
              </button>
            )}
          </div>
        </aside>
      </div>

      {confirmarFechamento && (
        <Modal
          titulo={`Encerrar conta da ${formatarMesa(numeroMesa)}?`}
          descricao="A comanda será fechada e a mesa voltará a ficar disponível."
          onClose={() => setConfirmarFechamento(false)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmarFechamento(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={processando}
                onClick={() => void handleFechar()}
              >
                {processando ? "Encerrando..." : "Encerrar conta"}
              </button>
            </>
          }
        >
          <div className={styles.modalTotal}>
            <span>Total a cobrar</span>
            <strong className="tabular">{formatarMoeda(total)}</strong>
          </div>
          {pendentesEntrega > 0 && (
            <div className="form-error">
              Atenção: {pendentesEntrega}{" "}
              {pendentesEntrega === 1 ? "pedido ainda não foi entregue" : "pedidos ainda não foram entregues"} à mesa.
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
