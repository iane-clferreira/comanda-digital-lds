import { useState } from 'react';
import { Mesas } from './pages/Mesas/Mesas';
import { Comanda } from './pages/Comanda/Comanda';

export function App() {
  const [telaAtual, setTelaAtual] = useState<'MESAS' | 'COMANDA'>('MESAS');

  if (telaAtual === 'COMANDA') {
    return (
      <Comanda
        onBack={() => setTelaAtual('MESAS')}
        onAdicionarItens={() => console.log('Próximo passo: Abrir Cardápio')}
      />
    );
  }

  return <Mesas onOpenComanda={() => setTelaAtual('COMANDA')} />;
}

export default App;