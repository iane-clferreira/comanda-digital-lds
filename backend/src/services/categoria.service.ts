import { prisma } from "../lib/prisma.js";
import { CriarCategoriaInput } from "../validators/categoria.validator.js";

export class CategoriaService {
  async listar() {
    return await prisma.categoria.findMany({
      where: { ativa: true },
      orderBy: { nome: "asc" },
      include: {
        _count: { select: { produtos: { where: { ativo: true } } } },
      },
    });
  }

  async criar(dados: CriarCategoriaInput) {
    const existente = await prisma.categoria.findUnique({
      where: { nome: dados.nome },
    });

    if (existente?.ativa) {
      throw new Error("CATEGORIA_JA_EXISTE");
    }

    // Categoria excluída anteriormente com o mesmo nome: reativa
    if (existente) {
      return await prisma.categoria.update({
        where: { id: existente.id },
        data: { ativa: true },
      });
    }

    return await prisma.categoria.create({ data: { nome: dados.nome } });
  }

  async excluir(id: string) {
    const categoria = await prisma.categoria.findUnique({
      where: { id },
      include: {
        _count: { select: { produtos: true } },
        produtos: { where: { ativo: true }, select: { id: true }, take: 1 },
      },
    });

    if (!categoria || !categoria.ativa) {
      throw new Error("CATEGORIA_NAO_ENCONTRADA");
    }

    if (categoria.produtos.length > 0) {
      throw new Error("CATEGORIA_COM_PRODUTOS");
    }

    // Ainda referenciada por produtos excluídos (histórico): só desativa
    if (categoria._count.produtos > 0) {
      await prisma.categoria.update({ where: { id }, data: { ativa: false } });
    } else {
      await prisma.categoria.delete({ where: { id } });
    }
  }
}
