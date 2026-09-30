import { useState } from 'react';
import { MesaCard} from '../../components/MesaCard/MesaCard';
import {type MesaData} from '../../types/mesa';
import styles from './Mesas.module.css';

// Dados simulados para desenvolvimento visual imediato alinhado ao protótipo - AJUSTAR DEPOIS
const DADOS_SIMULADOS: MesaData[] = [
  { id: '1', numero: 1, status: 'OCUPADA', garcom: 'Carlos M.', total: 187.40 },
  { id: '2', numero: 2, status: 'DISPONIVEL' },
  { id: '3', numero: 3, status: 'OCUPADA', garcom: 'Carlos M.', total: 94.50 },
  { id: '4', numero: 4, status: 'OCUPADA', garcom: 'Carlos M.', total: 187.40 },
  { id: '5', numero: 5, status: 'DISPONIVEL' },
  { id: '6', numero: 6, status: 'OCUPADA', garcom: 'Sarah L.', total: 310.00 },
  { id: '7', numero: 7, status: 'DISPONIVEL' },
  { id: '8', numero: 8, status: 'DISPONIVEL' },
  { id: '9', numero: 9, status: 'OCUPADA', garcom: 'Carlos M.', total: 64.20 },
  { id: '10', numero: 10, status: 'DISPONIVEL' },
];

interface MesasProps {
  onOpenComanda?: () => void;
}

type FiltroStatus = 'TODAS' | 'DISPONIVEIS' | 'OCUPADAS';

export function Mesas({ onOpenComanda }: MesasProps) {
  const [filtro, setFiltro] = useState<FiltroStatus>('TODAS');

  const disponiveisCount = DADOS_SIMULADOS.filter((m) => m.status === 'DISPONIVEL').length;
  const ocupadasCount = DADOS_SIMULADOS.filter((m) => m.status === 'OCUPADA').length;

  const mesasFiltradas = DADOS_SIMULADOS.filter((mesa) => {
    if (filtro === 'DISPONIVEIS') return mesa.status === 'DISPONIVEL';
    if (filtro === 'OCUPADAS') return mesa.status === 'OCUPADA';
    return true;
  });

  function SelecionarMesa(mesa: MesaData) {
    if (mesa.status === 'OCUPADA' && onOpenComanda) {
      onOpenComanda();
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.operatorInfo}>
          <h2>Estação de Serviço</h2>
          <span>Carlos M. (Garçom)</span>
        </div>
      </header>

      <nav className={styles.tabsContainer}>
        <button
          className={`${styles.tab} ${filtro === 'TODAS' ? styles.tabActive : ''}`}
          onClick={() => setFiltro('TODAS')}
        >
          Todas ({DADOS_SIMULADOS.length})
        </button>
        <button
          className={`${styles.tab} ${filtro === 'DISPONIVEIS' ? styles.tabActive : ''}`}
          onClick={() => setFiltro('DISPONIVEIS')}
        >
          Disponíveis ({disponiveisCount})
        </button>
        <button
          className={`${styles.tab} ${filtro === 'OCUPADAS' ? styles.tabActive : ''}`}
          onClick={() => setFiltro('OCUPADAS')}
        >
          Ocupadas ({ocupadasCount})
        </button>
      </nav>

      <main className={styles.grid}>
        {mesasFiltradas.map((mesa) => (
          <MesaCard key={mesa.id} mesa={mesa} onClick={SelecionarMesa} />
        ))}
      </main>
    </div>
  );
}