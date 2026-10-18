import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Armchair, BellRing, Check, LayoutGrid, RefreshCw, Users, Wallet } from "lucide-react";
import { MesaCard } from "../../components/MesaCard/MesaCard";
import { Modal } from "../../components/Modal/Modal";
import { PageHeader } from "../../components/PageHeader/PageHeader";
import { useAuth } from "../../contexts/auth";
import { useToast } from "../../contexts/toast";
import { useAgora, usePolling } from "../../hooks/usePolling";
import { comandaService } from "../../Services/comandaService";
import type { Mesa } from "../../types/mesa";
import type { Pedido } from "../../types/comanda";
import {
  formatarHora,
  formatarMesa,
  formatarMoeda,
  mensagemErro,
  minutosDesde,
  totalPedidos,
} from "../../utils/format";
import styles from "./Mesas.module.css";

type Filtro = "TODAS" | "DISPONIVEIS" | "OCUPADAS" | "MINHAS";

export function Mesas() {
  const { usuario } = useAuth();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const agora = useAgora();

  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState<Filtro>("TODAS");
  const [mesaParaAbrir, setMesaParaAbrir] = useState<Mesa | null>(null);
  const [abrindo, setAbrindo] = useState(false);
  const [servindo, setServindo] = useState<string | null>(null);

  async function carregarMesas() {
    try {
      setMesas(await comandaService.listarMesas());
    } catch (err) {
      mostrar(mensagemErro(err, "Erro ao carregar as mesas."), "erro");
    } finally {
      setCarregando(false);
    }
  }

  usePolling(carregarMesas, 15000);

  const ocupadas = mesas.filter((m) => m.status === "OCUPADA");
  const minhas = ocupadas.filter((m) => m.comandas?.[0]?.abertaPor?.id === usuario?.id);
  // Pedidos que a cozinha marcou como prontos e ainda não foram servidos
  const prontosParaServir: Array<{ mesa: Mesa; pedido: Pedido }> = ocupadas
    .flatMap((mesa) =>
      (mesa.comandas?.[0]?.pedidos ?? [])
        .filter((p) => p.status === "PRONTO")
        .map((pedido) => ({ mesa, pedido })),
    )
    .sort((a, b) => a.pedido.criadoEm.localeCompare(b.pedido.criadoEm));
  const pedidosProntos = prontosParaServir.length;
  const emAberto = ocupadas.reduce((acc, m) => acc + totalPedidos(m.comandas?.[0]?.pedidos), 0);

  const mesasFiltradas = mesas.filter((mesa) => {
    if (filtro === "DISPONIVEIS") return mesa.status === "DISPONIVEL";
    if (filtro === "OCUPADAS") return mesa.status === "OCUPADA";
    if (filtro === "MINHAS") return minhas.includes(mesa);
    return true;
  });

  const filtros: Array<{ id: Filtro; rotulo: string; total: number }> = [
    { id: "TODAS", rotulo: "Todas", total: mesas.length },
    { id: "DISPONIVEIS", rotulo: "Disponíveis", total: mesas.length - ocupadas.length },
    { id: "OCUPADAS", rotulo: "Ocupadas", total: ocupadas.length },
    { id: "MINHAS", rotulo: "Minhas mesas", total: minhas.length },
  ];

  function handleSelecionar(mesa: Mesa) {
    const comanda = mesa.comandas?.[0];
    if (mesa.status === "OCUPADA" && comanda) {
      navigate(`/comandas/${comanda.id}`);
    } else {
      setMesaParaAbrir(mesa);
    }
  }

  async function marcarServido({ mesa, pedido }: { mesa: Mesa; pedido: Pedido }) {
    setServindo(pedido.id);
    try {
      await comandaService.atualizarStatusPedido(pedido.id, "ENTREGUE");
      mostrar(`Pedido da ${formatarMesa(mesa.numero)} marcado como servido.`);
      await carregarMesas();
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível atualizar o pedido."), "erro");
    } finally {
      setServindo(null);
    }
  }

  async function handleAbrirMesa() {
    if (!mesaParaAbrir) return;
    setAbrindo(true);
    try {
      const comanda = await comandaService.abrirComanda(mesaParaAbrir.id);
      mostrar(`${formatarMesa(mesaParaAbrir.numero)} aberta. Lance o primeiro pedido.`);
      // Fluxo direto: abriu a mesa, já vai para o cardápio
      navigate(`/comandas/${comanda.id}/cardapio`);
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível abrir a mesa."), "erro");
      setAbrindo(false);
      setMesaParaAbrir(null);
      void carregarMesas();
    }
  }

  const resumo = [
    { icone: Armchair, rotulo: "Mesas livres", valor: mesas.length - ocupadas.length, cor: "verde" },
    { icone: Users, rotulo: "Mesas ocupadas", valor: ocupadas.length, cor: "vermelho" },
    { icone: BellRing, rotulo: "Pedidos prontos", valor: pedidosProntos, cor: "azul" },
    { icone: Wallet, rotulo: "Em aberto", valor: formatarMoeda(emAberto), cor: "neutro" },
  ];

  return (
    <>
      <PageHeader
        titulo="Salão"
        descricao={`Olá, ${usuario?.nome.split(" ")[0]}. Selecione uma mesa para abrir ou acompanhar o atendimento.`}
        acoes={
          <button type="button" className="btn btn-secondary" onClick={() => void carregarMesas()}>
            <RefreshCw size={16} />
            Atualizar
          </button>
        }
      />

      <section className={styles.resumo}>
        {resumo.map(({ icone: Icone, rotulo, valor, cor }) => (
          <div key={rotulo} className={`card ${styles.resumoCard}`}>
            <span className={`${styles.resumoIcone} ${styles[cor]}`}>
              <Icone size={18} />
            </span>
            <div>
              <span className={styles.resumoRotulo}>{rotulo}</span>
              <strong className="tabular">{valor}</strong>
            </div>
          </div>
        ))}
      </section>

      {prontosParaServir.length > 0 && (
        <section className={`card ${styles.prontos}`} aria-label="Pedidos prontos para servir">
          <header className={styles.prontosHeader}>
            <span className={styles.prontosIcone}>
              <BellRing size={18} />
            </span>
            <div>
              <h2>Prontos para servir</h2>
              <span>A cozinha finalizou estes pedidos. Leve à mesa e marque como servido.</span>
            </div>
          </header>
          <ul className={styles.prontosLista}>
            {prontosParaServir.map(({ mesa, pedido }) => (
              <li key={pedido.id}>
                <button
                  type="button"
                  className={styles.prontoMesa}
                  onClick={() => navigate(`/comandas/${mesa.comandas?.[0]?.id}`)}
                  title="Abrir comanda"
                >
                  {formatarMesa(mesa.numero)}
                </button>
                <div className={styles.prontoInfo}>
                  <span>
                    {pedido.itens
                      .map((i) => `${i.quantidade}x ${i.produto?.nome ?? "Item"}`)
                      .join(", ")}
                  </span>
                  <small className="muted">
                    Pedido às {formatarHora(pedido.criadoEm)} · há {minutosDesde(pedido.criadoEm, agora)} min
                  </small>
                </div>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  disabled={servindo === pedido.id}
                  onClick={() => void marcarServido({ mesa, pedido })}
                >
                  <Check size={14} /> Servido
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className={`pill-group ${styles.filtros}`} aria-label="Filtrar mesas">
        {filtros.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`pill ${filtro === f.id ? "pill-active" : ""}`}
            onClick={() => setFiltro(f.id)}
          >
            {f.rotulo} ({f.total})
          </button>
        ))}
      </nav>

      {carregando ? (
        <div className="empty-state">Carregando mesas...</div>
      ) : mesasFiltradas.length === 0 ? (
        <div className="empty-state card">
          <LayoutGrid size={32} />
          <strong>Nenhuma mesa neste filtro</strong>
          <span>Experimente outro filtro ou peça ao administrador para cadastrar mesas.</span>
        </div>
      ) : (
        <section className={styles.grid}>
          {mesasFiltradas.map((mesa) => (
            <MesaCard key={mesa.id} mesa={mesa} agora={agora} onClick={handleSelecionar} />
          ))}
        </section>
      )}

      {mesaParaAbrir && (
        <Modal
          titulo={`Abrir ${formatarMesa(mesaParaAbrir.numero)}`}
          descricao="Uma nova comanda será iniciada e a mesa ficará ocupada."
          onClose={() => setMesaParaAbrir(null)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setMesaParaAbrir(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={abrindo}
                onClick={() => void handleAbrirMesa()}
              >
                {abrindo ? "Abrindo..." : "Abrir e lançar pedido"}
              </button>
            </>
          }
        >
          <div className={styles.responsavel}>
            <span>Garçom responsável</span>
            <strong>{usuario?.nome}</strong>
          </div>
        </Modal>
      )}
    </>
  );
}
