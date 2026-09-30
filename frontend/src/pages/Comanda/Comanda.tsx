import type { ComandaDetalhada } from '../../types/comanda';
import styles from './Comanda.module.css';

interface ComandaProps {
  onBack: () => void;
  onAdicionarItens: () => void;
}

const COMANDA_MESA_04: ComandaDetalhada = {
  id: 'cmd-04',
  numeroMesa: 4,
  garcom: 'Carlos M.',
  tempoAtivo: '1h 14m',
  itens: [
    { id: '1', nome: 'Picanha Grelhada', quantidade: 1, precoUnitario: 89.0, status: 'PREPARANDO' },
    { id: '2', nome: 'Salada Caesar', quantidade: 1, precoUnitario: 38.4, status: 'ENTREGUE' },
    { id: '3', nome: 'Chopp', quantidade: 3, precoUnitario: 12.0, status: 'ENTREGUE' },
    { id: '4', nome: 'Mousse de Chocolate', quantidade: 2, precoUnitario: 12.0, status: 'PREPARANDO' },
  ],
};

export function Comanda({ onBack, onAdicionarItens }: ComandaProps) {
  const comanda = COMANDA_MESA_04;

  const totalGeral = comanda.itens.reduce(
    (acc, item) => acc + item.quantidade * item.precoUnitario,
    0
  );

  return (
    <div className={styles.container}>
      <header className={styles.topBar}>
        <button className={styles.backButton} onClick={onBack}>
          ←
        </button>
        <div className={styles.mesaInfo}>
          <h1>Mesa {String(comanda.numeroMesa).padStart(2, '0')}</h1>
          <span>Atendido por {comanda.garcom}</span>
        </div>
      </header>

      <section className={styles.sessionCard}>
        <div>
          <span className={styles.sessionLabel}>Tempo de Sessão Ativa</span>
          <p className={styles.sessionValue}>{comanda.tempoAtivo}</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className={styles.sessionLabel}>Total de Itens</span>
          <p className={styles.sessionValue}>
            {comanda.itens.reduce((acc, i) => acc + i.quantidade, 0)} itens
          </p>
        </div>
      </section>

      <h2 className={styles.sectionTitle}>Extrato do Pedido</h2>

      <main className={styles.itemList}>
        {comanda.itens.map((item) => (
          <div key={item.id} className={styles.itemCard}>
            <div className={styles.itemMain}>
              <span className={styles.itemQuantity}>{item.quantidade}x</span>
              <div className={styles.itemDetails}>
                <span className={styles.itemNome}>{item.nome}</span>
                <span className={styles.itemUnitario}>
                  Unid: R$ {item.precoUnitario.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <div className={styles.itemRight}>
              <span className={styles.itemTotal}>
                R$ {(item.quantidade * item.precoUnitario).toFixed(2).replace('.', ',')}
              </span>
              <span
                className={`${styles.badgeStatus} ${
                  item.status === 'PREPARANDO' ? styles.badgePreparando : styles.badgeEntregue
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </main>

      <footer className={styles.footerBar}>
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>Valor Total</span>
          <span className={styles.totalAmount}>
            R$ {totalGeral.toFixed(2).replace('.', ',')}
          </span>
        </div>

        <button className={styles.actionButton} onClick={onAdicionarItens}>
          + Adicionar Itens
        </button>
      </footer>
    </div>
  );
}