import { prisma } from "../lib/prisma.js";
import {
  CriarProdutoInput,
  ListarProdutosQuery,
} from "../validators/produto.validator.js";

export class ProdutoService {
  async listar(filtros: ListarProdutosQuery) {
    return await prisma.produto.findMany({
      where: {
        disponivel: true,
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
    });
  }
}
