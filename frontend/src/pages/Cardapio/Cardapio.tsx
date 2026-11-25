import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus, Search, Send, ShoppingCart, Trash } from "lucide-react";
import { PageHeader } from "../../components/PageHeader/PageHeader";
import { ProdutoImagem } from "../../components/ProdutoImagem/ProdutoImagem";
import { useToast } from "../../contexts/toast";
import { comandaService } from "../../Services/comandaService";
import type { ItemCarrinho, Produto } from "../../types/cardapio";
import type { Comanda } from "../../types/comanda";
import { formatarMesa, formatarMoeda, mensagemErro } from "../../utils/format";
import styles from "./Cardapio.module.css";

const TODAS = "__todas__";

type Carrinho = Record<string, { quantidade: number; observacao: string }>;

export function Cardapio() {
  const { comandaId = "" } = useParams();
  const navigate = useNavigate();
  const { mostrar } = useToast();
  const carrinhoRef = useRef<HTMLElement>(null);

  const [comanda, setComanda] = useState<Comanda | null>(null);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [categoriaAtiva, setCategoriaAtiva] = useState(TODAS);
  const [busca, setBusca] = useState("");
  const [carrinho, setCarrinho] = useState<Carrinho>({});
  const [observacaoGeral, setObservacaoGeral] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const [dadosComanda, dadosProdutos] = await Promise.all([
          comandaService.buscarComanda(comandaId),
          comandaService.listarProdutos(),
        ]);
        setComanda(dadosComanda);
        setProdutos(dadosProdutos);
      } catch (err) {
        mostrar(mensagemErro(err, "Erro ao carregar o cardápio."), "erro");
      } finally {
        setCarregando(false);
      }
    }
    void carregar();
  }, [comandaId, mostrar]);

  const categorias = Array.from(
    new Set(produtos.map((p) => p.categoria?.nome ?? "Outros")),
  ).sort((a, b) => a.localeCompare(b));

  const termo = busca.trim().toLowerCase();
  const produtosFiltrados = produtos.filter((p) => {
    if (termo) {
      return (
        p.nome.toLowerCase().includes(termo) ||
        (p.descricao ?? "").toLowerCase().includes(termo)
      );
    }
    return categoriaAtiva === TODAS || (p.categoria?.nome ?? "Outros") === categoriaAtiva;
  });

  const itens: ItemCarrinho[] = produtos
    .filter((p) => (carrinho[p.id]?.quantidade ?? 0) > 0)
    .map((p) => ({ produto: p, ...carrinho[p.id] }));

  const totalItens = itens.reduce((acc, i) => acc + i.quantidade, 0);
  const valorTotal = itens.reduce((acc, i) => acc + i.quantidade * Number(i.produto.preco), 0);

  function alterarQtd(produtoId: string, delta: number) {
    setCarrinho((atual) => {
      const item = atual[produtoId] ?? { quantidade: 0, observacao: "" };
      return {
        ...atual,
        [produtoId]: { ...item, quantidade: Math.max(0, item.quantidade + delta) },
      };
    });
  }

  function alterarObs(produtoId: string, observacao: string) {
    setCarrinho((atual) => ({
      ...atual,
      [produtoId]: { ...(atual[produtoId] ?? { quantidade: 0 }), observacao },
    }));
  }

  function remover(produtoId: string) {
    setCarrinho((atual) => {
      const restante = { ...atual };
      delete restante[produtoId];
      return restante;
    });
  }

  async function handleEnviar() {
    setEnviando(true);
    try {
      await comandaService.criarPedido(
        comandaId,
        itens.map((i) => ({
          produtoId: i.produto.id,
          quantidade: i.quantidade,
          observacao: i.observacao.trim() || undefined,
        })),
        observacaoGeral.trim() || undefined,
      );
      mostrar(`Pedido enviado para a cozinha (${totalItens} ${totalItens === 1 ? "item" : "itens"}).`);
      navigate(`/comandas/${comandaId}`);
    } catch (err) {
      mostrar(mensagemErro(err, "Falha ao enviar o pedido para a cozinha."), "erro");
      setEnviando(false);
    }
  }

  if (carregando) {
    return <div className="empty-state">Carregando cardápio...</div>;
  }

  const numeroMesa = comanda?.mesa?.numero ?? 0;

  if (!comanda || comanda.status !== "ABERTA") {
    return (
      <div className="empty-state card">
        <ShoppingCart size={32} />
        <strong>Esta comanda não está aberta</strong>
        <span>Não é possível lançar novos pedidos.</span>
        <Link to="/mesas" className="btn btn-secondary">
          Voltar ao salão
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        acima={
          <Link to={`/comandas/${comandaId}`} className={styles.voltar}>
            <ArrowLeft size={16} />
            Voltar para a comanda
          </Link>
        }
        titulo="Cardápio digital"
        descricao={`Terminal de pedidos — ${formatarMesa(numeroMesa)}`}
      />

      <div className={styles.layout}>
        <div className={styles.catalogo}>
          <div className={styles.filtros}>
            <label className={styles.busca}>
              <Search size={18} />
              <input
                className="input"
                type="search"
                placeholder="Buscar no cardápio..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </label>

            <nav className="pill-group" aria-label="Categorias">
              {[TODAS, ...categorias].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill ${!termo && categoriaAtiva === cat ? "pill-active" : ""}`}
                  onClick={() => {
                    setBusca("");
                    setCategoriaAtiva(cat);
                  }}
                >
                  {cat === TODAS ? "Todos" : cat}
                </button>
              ))}
            </nav>
          </div>

          {produtosFiltrados.length === 0 ? (
            <div className="empty-state card">
              <Search size={32} />
              <strong>Nenhum produto encontrado</strong>
              <span>Tente outro termo de busca ou categoria.</span>
            </div>
          ) : (
            <div className={styles.grid}>
              {produtosFiltrados.map((produto) => {
                const qtd = carrinho[produto.id]?.quantidade ?? 0;
                return (
                  <article
                    key={produto.id}
                    className={`card ${styles.produto} ${qtd > 0 ? styles.produtoSelecionado : ""}`}
                  >
                    <div className={styles.thumb}>
                      <ProdutoImagem imagem={produto.imagem} nome={produto.nome} tamanhoIcone={28} />
                      <span>{produto.categoria?.nome}</span>
                    </div>
                    <div className={styles.produtoInfo}>
                      <h3>{produto.nome}</h3>
                      {produto.descricao && <p>{produto.descricao}</p>}
                    </div>
                    <div className={styles.produtoRodape}>
                      <strong className="tabular">{formatarMoeda(produto.preco)}</strong>
                      {qtd === 0 ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => alterarQtd(produto.id, 1)}
                        >
                          <Plus size={14} /> Adicionar
                        </button>
                      ) : (
                        <Stepper
                          quantidade={qtd}
                          onMenos={() => alterarQtd(produto.id, -1)}
                          onMais={() => alterarQtd(produto.id, 1)}
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <aside className={styles.carrinho} ref={carrinhoRef} id="carrinho">
          <div className={`card ${styles.carrinhoCard}`}>
            <header className={styles.carrinhoHeader}>
              <h2>
                <ShoppingCart size={18} /> Novo pedido
              </h2>
              <span className="badge badge-info">{formatarMesa(numeroMesa)}</span>
            </header>

            {itens.length === 0 ? (
              <div className={styles.carrinhoVazio}>
                <ShoppingCart size={28} />
                <span>Nenhum item selecionado.</span>
                <small>Adicione produtos do cardápio ao lado.</small>
              </div>
            ) : (
              <ul className={styles.carrinhoItens}>
                {itens.map((item) => (
                  <li key={item.produto.id}>
                    <div className={styles.carrinhoLinha}>
                      <ProdutoImagem
                        imagem={item.produto.imagem}
                        nome={item.produto.nome}
                        className={styles.carrinhoMiniatura}
                        tamanhoIcone={14}
                      />
                      <span className={styles.carrinhoNome}>{item.produto.nome}</span>
                      <span className="tabular">
                        {formatarMoeda(item.quantidade * Number(item.produto.preco))}
                      </span>
                    </div>
                    <div className={styles.carrinhoLinha}>
                      <Stepper
                        quantidade={item.quantidade}
                        onMenos={() => alterarQtd(item.produto.id, -1)}
                        onMais={() => alterarQtd(item.produto.id, 1)}
                      />
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => remover(item.produto.id)}
                        aria-label={`Remover ${item.produto.nome}`}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                    <input
                      className={`input ${styles.obsInput}`}
                      placeholder="Observação (ex: sem cebola)"
                      value={item.observacao}
                      onChange={(e) => alterarObs(item.produto.id, e.target.value)}
                    />
                  </li>
                ))}
              </ul>
            )}

            {itens.length > 0 && (
              <div className="field">
                <label htmlFor="obs-geral">Observação geral do pedido</label>
                <textarea
                  id="obs-geral"
                  className="input"
                  rows={2}
                  placeholder="Ex: servir as bebidas primeiro"
                  value={observacaoGeral}
                  onChange={(e) => setObservacaoGeral(e.target.value)}
                />
              </div>
            )}

            <div className={styles.carrinhoTotal}>
              <span>
                Total ({totalItens} {totalItens === 1 ? "item" : "itens"})
              </span>
              <strong className="tabular">{formatarMoeda(valorTotal)}</strong>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg btn-block"
              disabled={totalItens === 0 || enviando}
              onClick={() => void handleEnviar()}
            >
              <Send size={18} />
              {enviando ? "Enviando..." : "Enviar para a cozinha"}
            </button>
          </div>
        </aside>
      </div>

      {totalItens > 0 && (
        <div className={styles.barraMobile}>
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={() => carrinhoRef.current?.scrollIntoView({ behavior: "smooth" })}
          >
            <ShoppingCart size={18} />
            Ver pedido · {totalItens} {totalItens === 1 ? "item" : "itens"} · {formatarMoeda(valorTotal)}
          </button>
        </div>
      )}
    </>
  );
}

interface StepperProps {
  quantidade: number;
  onMenos: () => void;
  onMais: () => void;
}

function Stepper({ quantidade, onMenos, onMais }: StepperProps) {
  return (
    <div className={styles.stepper}>
      <button type="button" onClick={onMenos} aria-label="Diminuir quantidade">
        <Minus size={14} />
      </button>
      <span className="tabular">{quantidade}</span>
      <button type="button" onClick={onMais} aria-label="Aumentar quantidade">
        <Plus size={14} />
      </button>
    </div>
  );
}
