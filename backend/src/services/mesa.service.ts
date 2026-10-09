import { prisma } from "../lib/prisma.js";

export class MesaService {
  async listarTodas() {
    return await prisma.mesa.findMany({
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
              include: {
                itens: true,
              },
            },
          },
        },
      },
    });
  }

  async criar(numero: number) {
    const mesaExistente = await prisma.mesa.findUnique({ where: { numero } });
    if (mesaExistente) {
      throw new Error("MESA_JA_EXISTE");
    }

    return await prisma.mesa.create({
      data: { numero },
    });
  }
}
