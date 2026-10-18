import { prisma } from "../lib/prisma.js";

export class MesaService {
  async listarTodas() {
    return await prisma.mesa.findMany({
      where: { ativa: true },
      orderBy: { numero: "asc" },
      include: {
        comandas: {
          where: { status: "ABERTA" },
          take: 1,
          include: {
            abertaPor: {
              select: { id: true, nome: true },
            },
            pedidos: {
              orderBy: { criadoEm: "asc" },
              include: {
                itens: {
                  include: { produto: { select: { id: true, nome: true } } },
                },
              },
            },
          },
        },
      },
    });
  }

  async criar(numero: number) {
    const mesaExistente = await prisma.mesa.findUnique({ where: { numero } });

    if (mesaExistente?.ativa) {
      throw new Error("MESA_JA_EXISTE");
    }

    // Mesa excluída anteriormente com o mesmo número: reativa
    if (mesaExistente) {
      return await prisma.mesa.update({
        where: { id: mesaExistente.id },
        data: { ativa: true, status: "DISPONIVEL" },
      });
    }

    return await prisma.mesa.create({
      data: { numero },
    });
  }

  async excluir(id: string) {
    const mesa = await prisma.mesa.findUnique({
      where: { id },
      include: { _count: { select: { comandas: true } } },
    });

    if (!mesa || !mesa.ativa) {
      throw new Error("MESA_NAO_ENCONTRADA");
    }

    if (mesa.status === "OCUPADA") {
      throw new Error("MESA_OCUPADA");
    }

    // Preserva o histórico de comandas: só desativa
    if (mesa._count.comandas > 0) {
      await prisma.mesa.update({ where: { id }, data: { ativa: false } });
    } else {
      await prisma.mesa.delete({ where: { id } });
    }
  }
}
