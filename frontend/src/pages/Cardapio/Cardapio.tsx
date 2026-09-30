import { useState } from 'react';
import type { CategoriaProduto, ItemCarrinho, ProdutoCatalogo } from '../../types/cardapio';
import styles from './Cardapio.module.css';

interface CardapioProps {
  numeroMesa: number;
  onBack: () => void;
  onEnviarPedido: (itens: ItemCarrinho[]) => void;
}

const PRODUTOS_BASE: ProdutoCatalogo[] = [
  {
    id: 'p1',
    nome: 'Salmão Grelhado',
    descricao: 'Salmão fresco com legumes da estação e manteiga com limão.',
    preco: 62.0,
    categoria: 'PRATOS',
  },
  {
    id: 'p2',
    nome: 'Picanha Grelhada',
    descricao: 'Corte nobre servido com arroz biro-biro e farofa crocante.',
    preco: 89.0,
    categoria: 'PRATOS',
  },
  {
    id: 'p3',
    nome: 'Filé Mignon',
    descricao: 'Filé mignon servido com pure de batata trufado e molho de vinho tinto.',
    preco: 78.0,
    categoria: 'PRATOS',
  },
  {
    id: 'p4',
    nome: 'Risoto de Cogumelos',
    descricao: 'Arroz arbóreo com cogumelos porcini frescos e grana padano.',
    preco: 54.0,
    categoria: 'PRATOS',
  },
  {
    id: 'p5',
    nome: 'Salada Caesar',
    descricao: 'Alface romana, croutons crocantes, queijo parmesão e molho caesar.',
    preco: 38.4,
    categoria: 'ENTRADAS',
  },
  {
    id: 'p6',
    nome: 'Batata Frita Rústica',
    descricao: 'Batatas com casca, alecrim e maionese artesanal da casa.',
    preco: 28.0,
    categoria: 'ENTRADAS',
  },
  {
    id: 'p7',
    nome: 'Chopp Artesanal 500ml',
    descricao: 'Chopp pilsen gelado servido na caneca congelada.',
    preco: 12.0,
    categoria: 'BEBIDAS',
  },
  {
    id: 'p8',
    nome: 'Mousse de Chocolate Belga',
    descricao: 'Mousse aerado de chocolate 70% com raspas de laranja.',
    preco: 24.0,
    categoria: 'SOBREMESAS',
  },
];

export function Cardapio({ numeroMesa, onBack, onEnviarPedido }: CardapioProps) {
  const [categoriaAtiva, setCategoriaAtiva] = useState<CategoriaProduto>('PRATOS');
  const [busca, setBusca] = useState('');
  
  // Guarda a quantidade e a observação de cada produto por id
  const [itensPedido, setItensPedido] = useState<Record<string, { quantidade: number; observacao: string }>>({});

  function handleAlterarQtd(produtoId: string, delta: number) {
    setItensPedido((prev) => {
      const atual = prev[produtoId] || { quantidade: 0, observacao: '' };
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
      const atual = prev[produtoId] || { quantidade: 0, observacao: '' };
      return {
        ...prev,
        [produtoId]: {
          ...atual,
          observacao,
        },
      };
    });
  }

  const produtosFiltrados = PRODUTOS_BASE.filter((p) => {
    const atendeCategoria = p.categoria === categoriaAtiva;
    const atendeBusca = p.nome.toLowerCase().includes(busca.toLowerCase());
    return busca ? atendeBusca : atendeCategoria;
  });

  // Calcula total de itens e valor total somando apenas os que tiverem quantidade > 0
  const itensSelecionados: ItemCarrinho[] = PRODUTOS_BASE.filter(
    (p) => (itensPedido[p.id]?.quantidade || 0) > 0
  ).map((p) => ({
    produto: p,
    quantidade: itensPedido[p.id].quantidade,
    observacao: itensPedido[p.id].observacao,
  }));

  const totalItens = itensSelecionados.reduce((acc, i) => acc + i.quantidade, 0);
  const valorTotal = itensSelecionados.reduce(
    (acc, i) => acc + i.quantidade * i.produto.preco,
    0
  );

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button className={styles.backButton} onClick={onBack}>
          ←
        </button>
        <div className={styles.headerInfo}>
          <h1>Cardápio Digital</h1>
          <span>Mesa {String(numeroMesa).padStart(2, '0')}</span>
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
          className={`${styles.categoryButton} ${categoriaAtiva === 'PRATOS' ? styles.categoryActive : ''}`}
          onClick={() => setCategoriaAtiva('PRATOS')}
        >
          Pratos Principais
        </button>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === 'ENTRADAS' ? styles.categoryActive : ''}`}
          onClick={() => setCategoriaAtiva('ENTRADAS')}
        >
          Entradas
        </button>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === 'BEBIDAS' ? styles.categoryActive : ''}`}
          onClick={() => setCategoriaAtiva('BEBIDAS')}
        >
          Bebidas
        </button>
        <button
          className={`${styles.categoryButton} ${categoriaAtiva === 'SOBREMESAS' ? styles.categoryActive : ''}`}
          onClick={() => setCategoriaAtiva('SOBREMESAS')}
        >
          Sobremesas
        </button>
      </nav>

      <main className={styles.productsList}>
        {produtosFiltrados.map((produto) => {
          const dadosItem = itensPedido[produto.id] || { quantidade: 0, observacao: '' };
          const qtd = dadosItem.quantidade;

          return (
            <div key={produto.id} className={styles.productCard}>
              <div className={styles.productTop}>
                <div className={styles.productInfo}>
                  <h3>{produto.nome}</h3>
                  <p>{produto.descricao}</p>
                </div>
                <span className={styles.productPrice}>
                  R$ {produto.preco.toFixed(2).replace('.', ',')}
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
            className={`${styles.sendButton} ${totalItens > 0 ? styles.sendButtonActive : ''}`}
            disabled={totalItens === 0}
            onClick={() => onEnviarPedido(itensSelecionados)}
          >
            {totalItens > 0
              ? `Enviar para Cozinha (${totalItens} ${totalItens === 1 ? 'item' : 'itens'} • R$ ${valorTotal.toFixed(2).replace('.', ',')})`
              : 'Nenhum item selecionado'}
          </button>
        </div>
      </footer>
    </div>
  );
}