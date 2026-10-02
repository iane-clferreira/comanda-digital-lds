import { useState, useEffect } from "react";
import type {
  ItemCarrinho,
  ProdutoCatalogo,
  CategoriaProduto,
} from "../../types/cardapio";
import { comandaService } from "../../Services/comandaService";
import styles from "./Cardapio.module.css";

interface CardapioProps {
  numeroMesa: number;
  onBack: () => void;
  onEnviarPedido: (itens: ItemCarrinho[]) => void;
}

export function Cardapio({
  numeroMesa,
  onBack,
  onEnviarPedido,
}: CardapioProps) {
  const [categoriaAtiva, setCategoriaAtiva] =
    useState<CategoriaProduto>("PRATOS");
  const [busca, setBusca] = useState("");
  const [produtos, setProdutos] = useState<ProdutoCatalogo[]>([]);

  // Guarda a quantidade e a observação de cada produto por id
  const [itensPedido, setItensPedido] = useState<
    Record<string, { quantidade: number; observacao: string }>
  >({});

  useEffect(() => {
    async function carregarProdutos() {
      try {
        const data = await comandaService.listarProdutos();
        const formatados: ProdutoCatalogo[] = data.map((p) => ({
          id: p.id,
          nome: p.nome,
          descricao: p.descricao,
          preco: Number(p.preco),
          categoria: p.categoria?.nome?.toUpperCase() || "PRATOS",
        }));
        setProdutos(formatados);
      } catch (err) {
        console.error("Erro ao procurar produtos:", err);
      }
    }

    carregarProdutos();
  }, []);

  function handleAlterarQtd(produtoId: string, delta: number) {
    setItensPedido((prev) => {
      const atual = prev[produtoId] || { quantidade: 0, observacao: "" };
      const novaQtd = Math.max(0, atual.quantidade + delta);
      return {
        ...prev,
        [produtoId]: {
          ...atual,
          quantidade: novaQtd,
        },
      };
    });
  }

  function handleAlterarObs(produtoId: string, observacao: string) {
    setItensPedido((prev) => {
      const atual = prev[produtoId] || { quantidade: 0, observacao: "" };
      return {
        ...prev,
        [produtoId]: {
          ...atual,
          observacao,
        },
      };
    });
  }

  const produtosFiltrados = produtos.filter((p) => {
    const atendeCategoria = p.categoria === categoriaAtiva;
    const atendeBusca = p.nome.toLowerCase().includes(busca.toLowerCase());
    return busca ? atendeBusca : atendeCategoria;
  });

  // Calcula total de itens e valor total somando apenas os que tiverem quantidade > 0
  const itensSelecionados: ItemCarrinho[] = produtos
    .filter((p) => (itensPedido[p.id]?.quantidade || 0) > 0)
    .map((p) => ({
      produto: p,
      quantidade: itensPedido[p.id].quantidade,
      observacao: itensPedido[p.id].observacao,
    }));

  const totalItens = itensSelecionados.reduce(
    (acc, i) => acc + i.quantidade,
    0,
  );
  const valorTotal = itensSelecionados.reduce(
    (acc, i) => acc + i.quantidade * i.produto.preco,
    0,
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={onBack}>
          ←
        </button>
        <div className={styles.headerInfo}>
          <h1>Cardápio Digital</h1>
          <span>Mesa {String(numeroMesa).padStart(2, "0")}</span>
        </div>
      </header>

      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="Buscar no cardápio..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      <nav className={styles.categoriesBar}>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === "PRATOS" ? styles.categoryActive : ""}`}
          onClick={() => setCategoriaAtiva("PRATOS")}
        >
          Pratos Principais
        </button>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === "ENTRADAS" ? styles.categoryActive : ""}`}
          onClick={() => setCategoriaAtiva("ENTRADAS")}
        >
          Entradas
        </button>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === "BEBIDAS" ? styles.categoryActive : ""}`}
          onClick={() => setCategoriaAtiva("BEBIDAS")}
        >
          Bebidas
        </button>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === "SOBREMESAS" ? styles.categoryActive : ""}`}
          onClick={() => setCategoriaAtiva("SOBREMESAS")}
        >
          Sobremesas
        </button>
      </nav>

      <main className={styles.productsList}>
        {produtosFiltrados.map((produto) => {
          const dadosItem = itensPedido[produto.id] || {
            quantidade: 0,
            observacao: "",
          };
          const qtd = dadosItem.quantidade;

          return (
            <div key={produto.id} className={styles.productCard}>
              <div className={styles.productTop}>
                <div className={styles.productInfo}>
                  <h3>{produto.nome}</h3>
                  {produto.descricao && <p>{produto.descricao}</p>}
                </div>
                <span className={styles.productPrice}>
                  R$ {produto.preco.toFixed(2).replace(".", ",")}
                </span>
              </div>

              <input
                type="text"
                className={styles.obsInput}
                placeholder="Adicionar observação... (ex: sem cebola)"
                value={dadosItem.observacao}
                onChange={(e) => handleAlterarObs(produto.id, e.target.value)}
              />

              <div className={styles.cardActions}>
                <div className={styles.quantityControls}>
                  <button
                    type="button"
                    className={styles.qtyButton}
                    onClick={() => handleAlterarQtd(produto.id, -1)}
                  >
                    -
                  </button>
                  <span className={styles.qtyNumber}>{qtd}</span>
                  <button
                    type="button"
                    className={styles.qtyButton}
                    onClick={() => handleAlterarQtd(produto.id, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </main>

      <footer className={styles.bottomBar}>
        <div className={styles.bottomContent}>
          <button
            type="button"
            className={`${styles.sendButton} ${totalItens > 0 ? styles.sendButtonActive : ""}`}
            disabled={totalItens === 0}
            onClick={() => onEnviarPedido(itensSelecionados)}
          >
            {totalItens > 0
              ? `Enviar para Cozinha (${totalItens} ${totalItens === 1 ? "item" : "itens"} • R$ ${valorTotal.toFixed(2).replace(".", ",")})`
              : "Nenhum item selecionado"}
          </button>
        </div>
      </footer>
    </div>
  );
}
