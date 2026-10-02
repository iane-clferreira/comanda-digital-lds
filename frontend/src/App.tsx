import { useEffect, useState } from "react";
import { Mesas } from "./pages/Mesas/Mesas";
import { Comanda } from "./pages/Comanda/Comanda";
import { Cardapio } from "./pages/Cardapio/Cardapio";
import { Login } from "./pages/Login/Login";
import { comandaService } from "./Services/comandaService";
import type { MesaData } from "./types/mesa";
import type { ItemComanda } from "./types/comanda";
import type { ItemCarrinho } from "./types/cardapio";

type Tela = "LOGIN" | "MESAS" | "COMANDA" | "CARDAPIO";

export function App() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("@comanda:token"),
  );
  const [usuarioLogado, setUsuarioLogado] = useState<{
    id: string;
    nome: string;
    funcao: string;
  } | null>(() => {
    const salvo = localStorage.getItem("@comanda:usuario");
    return salvo ? JSON.parse(salvo) : null;
  });
  const [telaAtual, setTelaAtual] = useState<Tela>(() =>
    localStorage.getItem("@comanda:token") ? "MESAS" : "LOGIN",
  );
  const [mesas, setMesas] = useState<MesaData[]>([]);
  const [mesaAtiva, setMesaAtiva] = useState<MesaData | null>(null);
  const [itensComanda, setItensComanda] = useState<ItemComanda[]>([]);

  // 1. Função de busca das mesas
  async function carregarMesas() {
    try {
      const dados = await comandaService.listarMesas();

      const mesasFormatadas: MesaData[] = dados.map((m) => {
        const comandaAberta = m.comandas?.find((c) => c.status === "ABERTA");
        let totalCalculado = 0;

        if (comandaAberta?.pedidos) {
          totalCalculado = comandaAberta.pedidos.reduce((acc, pedido) => {
            const totalPedido = pedido.itens.reduce((soma, item) => {
              return soma + item.quantidade * Number(item.precoUnitario);
            }, 0);
            return acc + totalPedido;
          }, 0);
        }

        return {
          id: m.id,
          numero: m.numero,
          status: m.status,
          garcom: comandaAberta?.abertaPor?.nome || undefined,
          total: m.status === "OCUPADA" ? totalCalculado : undefined,
          comandaId: comandaAberta?.id,
        };
      });

      setMesas(mesasFormatadas);
    } catch (err) {
      console.error("Erro ao listar mesas:", err);
    }
  }

  // 2. useEffect para carregar as mesas ao iniciar o app, caso haja token
  useEffect(() => {
    if (!localStorage.getItem("@comanda:token")) {
      return;
    }

    const timer = window.setTimeout(() => {
      void carregarMesas();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  //2. Função para lidar com o sucesso do login, salvando o token e o usuário logado no estado e localStorage
  async function handleLoginSuccess() {
    const tokenSalvo = localStorage.getItem("@comanda:token");
    const userSalvo = localStorage.getItem("@comanda:usuario");

    setToken(tokenSalvo);
    setUsuarioLogado(userSalvo ? JSON.parse(userSalvo) : null);
    setTelaAtual("MESAS");
    await carregarMesas();
  }

  // 4. Buscar detalhes da comanda
  async function carregarComanda(comandaId: string) {
    try {
      const data = await comandaService.buscarComanda(comandaId);

      if (data.abertaPor?.nome) {
        setMesaAtiva((prev) =>
          prev ? { ...prev, garcom: data.abertaPor.nome } : null,
        );
      }

      const itens: ItemComanda[] = [];
      if (data.pedidos) {
        for (const ped of data.pedidos) {
          for (const it of ped.itens) {
            itens.push({
              id: it.id,
              nome: it.produto?.nome || "Item do Pedido",
              quantidade: it.quantidade,
              precoUnitario: Number(it.precoUnitario),
              observacao: it.observacao || undefined,
              status:
                ped.status === "PENDENTE" || ped.status === "EM_PREPARACAO"
                  ? "PREPARANDO"
                  : "ENTREGUE",
            });
          }
        }
      }
      setItensComanda(itens);
    } catch (err) {
      console.error("Erro ao buscar comanda:", err);
    }
  }

  // Abertura de Mesa
  async function handleAbrirMesa(mesaId: string) {
    try {
      const resp = await comandaService.abrirComanda(mesaId);

      // Lê o usuário logado salvo no localStorage
      const usuarioSalvo = localStorage.getItem("@comanda:usuario");
      const usuarioObj = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;
      const nomeAtendente = usuarioObj?.nome || "Atendente";

      await carregarMesas();

      const mesa = mesas.find((m) => m.id === mesaId);
      if (mesa) {
        setMesaAtiva({
          ...mesa,
          status: "OCUPADA",
          garcom: nomeAtendente,
          comandaId: resp.id,
        });
        setItensComanda([]);
        setTelaAtual("COMANDA");
      }
    } catch (err) {
      console.error("Erro ao abrir comanda:", err);
      alert("Não foi possível abrir a mesa.");
    }
  }

  // Selecionar Mesa Ocupada
  async function handleSelecionarMesa(mesa: MesaData) {
    setMesaAtiva(mesa);
    if (mesa.comandaId) {
      await carregarComanda(mesa.comandaId);
    }
    setTelaAtual("COMANDA");
  }

  // Enviar Pedidos
  async function handleEnviarPedido(novosItens: ItemCarrinho[]) {
    if (!mesaAtiva?.comandaId) {
      alert("Nenhuma comanda vinculada a esta mesa.");
      return;
    }

    try {
      const payloadItens = novosItens.map((i) => ({
        produtoId: i.produto.id,
        quantidade: i.quantidade,
        observacao: i.observacao || undefined,
      }));

      await comandaService.criarPedido(mesaAtiva.comandaId, payloadItens);

      await carregarComanda(mesaAtiva.comandaId);
      await carregarMesas();

      setTelaAtual("COMANDA");
    } catch (err) {
      console.error("Erro ao criar pedido:", err);
      alert("Falha ao enviar pedidos para a cozinha.");
    }
  }

  // Encerrar a comanda e libertar a mesa
  async function handleFecharComanda() {
    if (!mesaAtiva?.comandaId) {
      alert("Nenhuma comanda vinculada a esta mesa.");
      return;
    }

    try {
      await comandaService.fecharComanda(mesaAtiva.comandaId);
      // Recarrega as mesas para atualizar os status (a mesa voltará para DISPONIVEL)
      await carregarMesas();
      setMesaAtiva(null);
      setItensComanda([]);
      setTelaAtual("MESAS");
    } catch (err) {
      console.error("Erro ao fechar comanda:", err);
      alert("Não foi possível encerrar a conta.");
    }
  }

  if (!token || telaAtual === "LOGIN") {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (telaAtual === "CARDAPIO" && mesaAtiva) {
    return (
      <Cardapio
        numeroMesa={mesaAtiva.numero}
        onBack={() => setTelaAtual("COMANDA")}
        onEnviarPedido={handleEnviarPedido}
      />
    );
  }

  if (telaAtual === "COMANDA" && mesaAtiva) {
    return (
      <Comanda
        numeroMesa={mesaAtiva.numero}
        garcom={mesaAtiva.garcom || usuarioLogado?.nome || "Atendente"}
        clienteNome={mesaAtiva.clienteNome}
        itens={itensComanda}
        onBack={() => {
          void carregarMesas();
          setTelaAtual("MESAS");
        }}
        onAdicionarItens={() => setTelaAtual("CARDAPIO")}
        onFecharComanda={handleFecharComanda}
      />
    );
  }

  return (
    <Mesas
      mesas={mesas}
      onOpenComanda={handleSelecionarMesa}
      onAbrirMesa={handleAbrirMesa}
    />
  );
}

export default App;
