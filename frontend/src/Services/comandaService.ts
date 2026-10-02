import { api } from "./api";

export interface UsuarioAuth {
  id: string;
  nome: string;
  email: string;
  funcao: "ATENDENTE" | "COZINHA" | "ADMIN";
}

export interface LoginResponse {
  token: string;
  usuario?: UsuarioAuth;
}

export interface MesaBackend {
  id: string;
  numero: number;
  status: "DISPONIVEL" | "OCUPADA";
  comandas?: Array<{
    id: string;
    status: "ABERTA" | "FECHADA";
    abertaPor?: { nome: string };
    pedidos?: Array<{
      id: string;
      status: string;
      itens: Array<{
        id: string;
        quantidade: number;
        precoUnitario: number | string;
        observacao?: string | null;
        produto?: {
          id: string;
          nome: string;
          preco: number | string;
        };
      }>;
    }>;
  }>;
}

export interface ProdutoBackend {
  id: string;
  nome: string;
  descricao?: string | null;
  preco: number | string;
  disponivel: boolean;
  categoriaId: string;
  categoria?: {
    id: string;
    nome: string;
  };
}

export interface ItemPedidoInput {
  produtoId: string;
  quantidade: number;
  observacao?: string;
}

export const comandaService = {
  // Autenticação
  async login(email: string, senha: string): Promise<LoginResponse> {
    const { data } = await api.post("/auth/login", { email, senha });
    if (data.token) {
      localStorage.setItem("@comanda:token", data.token);
      localStorage.setItem("@comanda:usuario", JSON.stringify(data.usuario));
    }
    return data;
  },

  // Mesas
  async listarMesas(): Promise<MesaBackend[]> {
    const { data } = await api.get("/mesas");
    return data;
  },

  // Abrir Comanda na Mesa
  async abrirComanda(mesaId: string) {
    const { data } = await api.post(`/mesas/${mesaId}/comanda`);
    return data;
  },

  // Buscar detalhes de uma Comanda
  async buscarComanda(comandaId: string) {
    const { data } = await api.get(`/comandas/${comandaId}`);
    return data;
  },

  // Fechar Comanda
  async fecharComanda(comandaId: string) {
    const { data } = await api.patch(`/comandas/${comandaId}/fechar`);
    return data;
  },

  // Produtos do Cardápio
  async listarProdutos(): Promise<ProdutoBackend[]> {
    const { data } = await api.get("/produtos");
    return data;
  },

  // Lançar Pedidos na Comanda Aberta
  async criarPedido(
    comandaId: string,
    itens: ItemPedidoInput[],
    observacaoGeral?: string,
  ) {
    const { data } = await api.post(`/comandas/${comandaId}/pedidos`, {
      observacao: observacaoGeral,
      itens,
    });
    return data;
  },
};
