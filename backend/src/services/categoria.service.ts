import { prisma } from "../lib/prisma.js";
import { CriarCategoriaInput } from "../validators/categoria.validator.js";

export class CategoriaService {
  async listar() {
    return await prisma.categoria.findMany({
      orderBy: { nome: "asc" },
      include: { _count: { select: { produtos: true } } },
    });
  }

  async criar(dados: CriarCategoriaInput) {
    const existente = await prisma.categoria.findUnique({
      where: { nome: dados.nome },
    });

    if (existente) {
      throw new Error("CATEGORIA_JA_EXISTE");
    }

    return await prisma.categoria.create({ data: { nome: dados.nome } });
  }
}
