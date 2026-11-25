import { api } from "./api";
import type { UsuarioLogado } from "../types/usuario";
import type { Mesa } from "../types/mesa";
import type { Categoria, Produto } from "../types/cardapio";
import type {
  Comanda,
  EstatisticasCozinha,
  ItemPedidoInput,
  Pedido,
  PedidoCozinha,
  StatusPedido,
} from "../types/comanda";

export interface LoginResponse {
  token: string;
  usuario: UsuarioLogado;
}

export const comandaService = {
  // Autenticação
  async login(email: string, senha: string): Promise<LoginResponse> {
    const { data } = await api.post("/auth/login", { email, senha });
    return data;
  },

  // Mesas
  async listarMesas(): Promise<Mesa[]> {
    const { data } = await api.get("/mesas");
    return data;
  },

  // Abrir Comanda na Mesa
  async abrirComanda(mesaId: string): Promise<Comanda> {
    const { data } = await api.post(`/mesas/${mesaId}/comanda`);
    return data;
  },

  // Buscar detalhes de uma Comanda
  async buscarComanda(comandaId: string): Promise<Comanda> {
    const { data } = await api.get(`/comandas/${comandaId}`);
    return data;
  },

  // Fechar Comanda
  async fecharComanda(comandaId: string) {
    const { data } = await api.patch(`/comandas/${comandaId}/fechar`);
    return data;
  },

  // Produtos do Cardápio (apenas disponíveis)
  async listarProdutos(): Promise<Produto[]> {
    const { data } = await api.get("/produtos");
    return data;
  },

  async listarCategorias(): Promise<Categoria[]> {
    const { data } = await api.get("/categorias");
    return data;
  },

  // Lançar Pedidos na Comanda Aberta
  async criarPedido(
    comandaId: string,
    itens: ItemPedidoInput[],
    observacaoGeral?: string,
  ): Promise<Pedido> {
    const { data } = await api.post(`/comandas/${comandaId}/pedidos`, {
      observacao: observacaoGeral,
      itens,
    });
    return data;
  },

  // Cozinha
  async listarPedidosCozinha(): Promise<PedidoCozinha[]> {
    const { data } = await api.get("/cozinha/pedidos");
    return data;
  },

  async estatisticasCozinha(): Promise<EstatisticasCozinha> {
    const { data } = await api.get("/cozinha/estatisticas");
    return data;
  },

  async atualizarStatusPedido(pedidoId: string, status: StatusPedido) {
    const { data } = await api.patch(`/pedidos/${pedidoId}/status`, { status });
    return data;
  },
};
