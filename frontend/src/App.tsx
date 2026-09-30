import { useState } from 'react';
import { Mesas } from './pages/Mesas/Mesas';
import { Comanda } from './pages/Comanda/Comanda';
import { Cardapio } from './pages/Cardapio/Cardapio';
import type { ItemComanda } from './types/comanda';
import type { ItemCarrinho } from './types/cardapio';
import type { MesaData } from './types/mesa';

type Tela = 'MESAS' | 'COMANDA' | 'CARDAPIO';

const DADOS_INICIAIS_MESAS: MesaData[] = [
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

// Comandas ativas indexadas pelo ID da mesa
const COMANDAS_INICIAIS: Record<string, ItemComanda[]> = {
  '4': [
    { id: '1', nome: 'Picanha Grelhada', quantidade: 1, precoUnitario: 89.0, status: 'PREPARANDO' },
    { id: '2', nome: 'Salada Caesar', quantidade: 1, precoUnitario: 38.4, status: 'ENTREGUE' },
    { id: '3', nome: 'Chopp', quantidade: 3, precoUnitario: 12.0, status: 'ENTREGUE' },
    { id: '4', nome: 'Mousse de Chocolate', quantidade: 2, precoUnitario: 12.0, status: 'PREPARANDO' },
  ],
};

export function App() {
  const [telaAtual, setTelaAtual] = useState<Tela>('MESAS');
  const [mesas, setMesas] = useState<MesaData[]>(DADOS_INICIAIS_MESAS);
  const [mesaAtiva, setMesaAtiva] = useState<MesaData | null>(null);
  const [comandas, setComandas] = useState<Record<string, ItemComanda[]>>(COMANDAS_INICIAIS);

  function handleAbrirMesa(mesaId: string, garcom: string) {
    let mesaAtualizada: MesaData | null = null;

    setMesas((prev) =>
      prev.map((m) => {
        if (m.id === mesaId) {
          mesaAtualizada = {
            ...m,
            status: 'OCUPADA',
            garcom,
            total: 0,
          };
          return mesaAtualizada;
        }
        return m;
      })
    );

    // Inicializa a lista de itens da nova mesa como vazia
    setComandas((prev) => ({ ...prev, [mesaId]: [] }));

    if (mesaAtualizada) {
      setMesaAtiva(mesaAtualizada);
      setTelaAtual('COMANDA');
    }
  }

  function handleSelecionarMesaOcupada(mesa: MesaData) {
    setMesaAtiva(mesa);
    setTelaAtual('COMANDA');
  }

  function handleEnviarPedido(novosItens: ItemCarrinho[]) {
    if (!mesaAtiva) return;

    const itensFormatados: ItemComanda[] = novosItens.map((item, index) => ({
      id: `${Date.now()}-${index}`,
      nome: item.produto.nome,
      quantidade: item.quantidade,
      precoUnitario: item.produto.preco,
      status: 'PREPARANDO',
      observacao: item.observacao || undefined,
    }));

    const itensAtuais = comandas[mesaAtiva.id] || [];
    const todosItens = [...itensAtuais, ...itensFormatados];

    // Atualiza itens da mesa ativa
    setComandas((prev) => ({
      ...prev,
      [mesaAtiva.id]: todosItens,
    }));

    // Recalcula o total da mesa na lista principal
    const novoTotal = todosItens.reduce((acc, i) => acc + i.quantidade * i.precoUnitario, 0);
    setMesas((prev) =>
      prev.map((m) => (m.id === mesaAtiva.id ? { ...m, total: novoTotal } : m))
    );

    setTelaAtual('COMANDA');
  }

  if (telaAtual === 'CARDAPIO' && mesaAtiva) {
    return (
      <Cardapio
        numeroMesa={mesaAtiva.numero}
        onBack={() => setTelaAtual('COMANDA')}
        onEnviarPedido={handleEnviarPedido}
      />
    );
  }

  if (telaAtual === 'COMANDA' && mesaAtiva) {
    const itens = comandas[mesaAtiva.id] || [];
    return (
      <Comanda
        numeroMesa={mesaAtiva.numero}
        garcom={mesaAtiva.garcom}
        itens={itens}
        onBack={() => setTelaAtual('MESAS')}
        onAdicionarItens={() => setTelaAtual('CARDAPIO')}
      />
    );
  }

  return (
    <Mesas
      mesas={mesas}
      onOpenComanda={handleSelecionarMesaOcupada}
      onAbrirMesa={handleAbrirMesa}
    />
  );
}

export default App;