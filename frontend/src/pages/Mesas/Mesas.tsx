import { useState } from "react";
import { MesaCard } from "../../components/MesaCard/MesaCard";
import { ModalAbrirMesa } from "../../components/ModalAbrirMesa/ModalAbrirMesa";
import type { MesaData } from "../../types/mesa";
import styles from "./Mesas.module.css";

interface MesasProps {
  mesas: MesaData[];
  onOpenComanda: (mesa: MesaData) => void;
  onAbrirMesa: (mesaId: string, garcom: string) => void;
}

type FiltroStatus = "TODAS" | "DISPONIVEIS" | "OCUPADAS";

export function Mesas({ mesas, onOpenComanda, onAbrirMesa }: MesasProps) {
  const [filtro, setFiltro] = useState<FiltroStatus>("TODAS");
  const [mesaParaAbrir, setMesaParaAbrir] = useState<MesaData | null>(null);

  // 1. Resgata o usuário logado no localStorage
  const usuarioSalvo = localStorage.getItem("@comanda:usuario");
  const usuarioObj = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;
  const nomeLogado = usuarioObj?.nome || "Atendente";

  const disponiveisCount = mesas.filter(
    (m) => m.status === "DISPONIVEL",
  ).length;
  const ocupadasCount = mesas.filter((m) => m.status === "OCUPADA").length;

  const mesasFiltradas = mesas.filter((mesa) => {
    if (filtro === "DISPONIVEIS") return mesa.status === "DISPONIVEL";
    if (filtro === "OCUPADAS") return mesa.status === "OCUPADA";
    return true;
  });

  function handleSelectMesa(mesa: MesaData) {
    if (mesa.status === "OCUPADA") {
      onOpenComanda(mesa);
    } else {
      setMesaParaAbrir(mesa);
    }
  }

  function handleConfirmarAbertura(mesaId: string, garcom: string) {
    onAbrirMesa(mesaId, garcom);
    setMesaParaAbrir(null);
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.operatorInfo}>
          <h2>Estação de Serviço</h2>
          {/*exibe o usuario que está logado de verdade}*/}
          <span>
            {nomeLogado} ({usuarioObj?.funcao || "Atendente"})
          </span>
        </div>
      </header>

      <nav className={styles.tabsContainer}>
        <button
          className={`${styles.tab} ${filtro === "TODAS" ? styles.tabActive : ""}`}
          onClick={() => setFiltro("TODAS")}
        >
          Todas ({mesas.length})
        </button>
        <button
          className={`${styles.tab} ${filtro === "DISPONIVEIS" ? styles.tabActive : ""}`}
          onClick={() => setFiltro("DISPONIVEIS")}
        >
          Disponíveis ({disponiveisCount})
        </button>
        <button
          className={`${styles.tab} ${filtro === "OCUPADAS" ? styles.tabActive : ""}`}
          onClick={() => setFiltro("OCUPADAS")}
        >
          Ocupadas ({ocupadasCount})
        </button>
      </nav>

      <main className={styles.grid}>
        {mesasFiltradas.map((mesa) => (
          <MesaCard key={mesa.id} mesa={mesa} onClick={handleSelectMesa} />
        ))}
      </main>

      {mesaParaAbrir && (
        <ModalAbrirMesa
          mesa={mesaParaAbrir}
          onConfirm={handleConfirmarAbertura}
          onCancel={() => setMesaParaAbrir(null)}
        />
      )}
    </div>
  );
}
