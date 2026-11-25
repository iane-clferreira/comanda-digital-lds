import { api } from "./api";
import type { Categoria, Produto } from "../types/cardapio";
import type { Mesa } from "../types/mesa";
import type { FuncaoUsuario, Usuario } from "../types/usuario";

export interface ProdutoInput {
  nome: string;
  descricao?: string | null;
  imagem?: string | null;
  preco: number;
  categoriaId: string;
}

export interface UsuarioInput {
  nome: string;
  email: string;
  senha: string;
  funcao: FuncaoUsuario;
}

export const adminService = {
  // Produtos (inclui os indisponíveis)
  async listarProdutos(): Promise<Produto[]> {
    const { data } = await api.get("/produtos", { params: { todos: "true" } });
    return data;
  },

  async criarProduto(dados: ProdutoInput): Promise<Produto> {
    const { data } = await api.post("/produtos", dados);
    return data;
  },

  async atualizarProduto(
    id: string,
    dados: Partial<ProdutoInput> & { disponivel?: boolean },
  ): Promise<Produto> {
    const { data } = await api.put(`/produtos/${id}`, dados);
    return data;
  },

  async excluirProduto(id: string) {
    await api.delete(`/produtos/${id}`);
  },

  // Categorias
  async criarCategoria(nome: string): Promise<Categoria> {
    const { data } = await api.post("/categorias", { nome });
    return data;
  },

  async excluirCategoria(id: string) {
    await api.delete(`/categorias/${id}`);
  },

  // Mesas
  async criarMesa(numero: number): Promise<Mesa> {
    const { data } = await api.post("/mesas", { numero });
    return data;
  },

  async excluirMesa(id: string) {
    await api.delete(`/mesas/${id}`);
  },

  // Equipe
  async listarUsuarios(): Promise<Usuario[]> {
    const { data } = await api.get("/usuarios");
    return data;
  },

  async criarUsuario(dados: UsuarioInput): Promise<Usuario> {
    const { data } = await api.post("/usuarios", dados);
    return data;
  },
};
