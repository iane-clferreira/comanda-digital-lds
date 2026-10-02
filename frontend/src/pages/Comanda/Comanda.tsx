import type { ItemComanda } from "../../types/comanda";
import styles from "./Comanda.module.css";

interface ComandaProps {
  numeroMesa: number;
  garcom: string;
  clienteNome?: string;
  itens: ItemComanda[];
  onBack: () => void;
  onAdicionarItens: () => void;
  onFecharComanda: () => void;
}

export function Comanda({
  numeroMesa,
  garcom,
  clienteNome,
  itens,
  onBack,
  onAdicionarItens,
  onFecharComanda,
}: ComandaProps) {
  const totalGeral = itens.reduce(
    (acc, item) => acc + item.quantidade * item.precoUnitario,
    0,
  );

  const totalItens = itens.reduce((acc, i) => acc + i.quantidade, 0);

  return (
    <div className={styles.container}>
      <header className={styles.topBar}>
        <button className={styles.backButton} onClick={onBack}>
          ←
        </button>
        <div className={styles.mesaInfo}>
          <h1>Mesa {String(numeroMesa).padStart(2, "0")}</h1>
          <span>Atendido por {garcom}</span>
        </div>
      </header>

      <section className={styles.sessionCard}>
        <div>
          <span className={styles.sessionLabel}>Cliente Responsável</span>
          <p className={styles.sessionValue}>
            {clienteNome?.trim() ? clienteNome : "Não informado"}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <span className={styles.sessionLabel}>Total de Itens</span>
          <p className={styles.sessionValue}>
            {totalItens} {totalItens === 1 ? "item" : "itens"}
          </p>
        </div>
      </section>

      <h2 className={styles.sectionTitle}>Extrato do Pedido</h2>

      <main className={styles.itemList}>
        {itens.map((item) => (
          <div key={item.id} className={styles.itemCard}>
            <div className={styles.itemMain}>
              <span className={styles.itemQuantity}>{item.quantidade}x</span>
              <div className={styles.itemDetails}>
                <span className={styles.itemNome}>{item.nome}</span>
                {item.observacao && (
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "#ea580c",
                      fontStyle: "italic",
                    }}
                  >
                    Obs: {item.observacao}
                  </span>
                )}
                <span className={styles.itemUnitario}>
                  Unid: R$ {item.precoUnitario.toFixed(2).replace(".", ",")}
                </span>
              </div>
            </div>

            <div className={styles.itemRight}>
              <span className={styles.itemTotal}>
                R${" "}
                {(item.quantidade * item.precoUnitario)
                  .toFixed(2)
                  .replace(".", ",")}
              </span>
              <span
                className={`${styles.badgeStatus} ${
                  item.status === "PREPARANDO"
                    ? styles.badgePreparando
                    : styles.badgeEntregue
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </main>

      <footer className={styles.footerActions}>
        <button
          type="button"
          className={styles.btnAddItens}
          onClick={onAdicionarItens}
        >
          + Adicionar Itens
        </button>

        <button
          type="button"
          className={styles.btnCloseComanda}
          onClick={() => {
            if (
              window.confirm(
                `Deseja realmente encerrar a conta da Mesa ${numeroMesa}? Total: R$ ${totalGeral.toFixed(2).replace(".", ",")}`,
              )
            ) {
              onFecharComanda();
            }
          }}
        >
          Encerrar Conta
        </button>
      </footer>
    </div>
  );
}
