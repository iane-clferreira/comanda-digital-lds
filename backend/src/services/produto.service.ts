import { prisma } from "../lib/prisma.js";
import {
  AtualizarProdutoInput,
  CriarProdutoInput,
  ListarProdutosQuery,
} from "../validators/produto.validator.js";

export class ProdutoService {
  async listar(filtros: ListarProdutosQuery) {
    return await prisma.produto.findMany({
      where: {
        disponivel: filtros.todos === "true" ? undefined : true,
        categoriaId: filtros.categoriaId || undefined,
        nome: filtros.busca
          ? { contains: filtros.busca, mode: "insensitive" }
          : undefined,
      },
      include: { categoria: true },
      orderBy: { nome: "asc" },
    });
  }

  async criar(dados: CriarProdutoInput) {
    return await prisma.produto.create({
      data: {
        nome: dados.nome,
        descricao: dados.descricao,
        preco: dados.preco,
        categoriaId: dados.categoriaId,
      },
      include: { categoria: true },
    });
  }

  async atualizar(id: string, dados: AtualizarProdutoInput) {
    const produto = await prisma.produto.findUnique({ where: { id } });

    if (!produto) {
      throw new Error("PRODUTO_NAO_ENCONTRADO");
    }

    return await prisma.produto.update({
      where: { id },
      data: dados,
      include: { categoria: true },
    });
  }
}
