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
        ativo: true,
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
        imagem: dados.imagem,
        preco: dados.preco,
        categoriaId: dados.categoriaId,
      },
      include: { categoria: true },
    });
  }

  async atualizar(id: string, dados: AtualizarProdutoInput) {
    const produto = await prisma.produto.findUnique({ where: { id } });

    if (!produto || !produto.ativo) {
      throw new Error("PRODUTO_NAO_ENCONTRADO");
    }

    return await prisma.produto.update({
      where: { id },
      data: dados,
      include: { categoria: true },
    });
  }

  async excluir(id: string) {
    const produto = await prisma.produto.findUnique({
      where: { id },
      include: { _count: { select: { itensPedido: true } } },
    });

    if (!produto || !produto.ativo) {
      throw new Error("PRODUTO_NAO_ENCONTRADO");
    }

    // Produto que já foi pedido continua nos extratos: só desativa
    if (produto._count.itensPedido > 0) {
      await prisma.produto.update({
        where: { id },
        data: { ativo: false, disponivel: false },
      });
    } else {
      await prisma.produto.delete({ where: { id } });
    }
  }
}
