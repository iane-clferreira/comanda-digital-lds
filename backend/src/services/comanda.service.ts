import { prisma } from "../lib/prisma.js";

export class ComandaService {
  async abrir(mesaId: string, usuarioId: string) {
    const comandaAtiva = await prisma.comanda.findFirst({
      where: { mesaId, status: "ABERTA" },
    });

    if (comandaAtiva) {
      throw new Error("MESA_JA_OCUPADA");
    }

    return await prisma.$transaction(async (tx) => {
      await tx.mesa.update({
        where: { id: mesaId },
        data: { status: "OCUPADA" },
      });

      return await tx.comanda.create({
        data: {
          mesaId,
          abertaPorId: usuarioId,
          status: "ABERTA",
        },
      });
    });
  }

  async buscarPorId(id: string) {
    const comanda = await prisma.comanda.findUnique({
      where: { id },
      include: {
        mesa: true,
        abertaPor: { select: { id: true, nome: true } },
        pedidos: {
          orderBy: { criadoEm: "asc" },
          include: {
            itens: {
              include: { produto: { omit: { imagem: true } } },
            },
          },
        },
      },
    });

    if (!comanda) {
      throw new Error("COMANDA_NAO_ENCONTRADA");
    }

    return comanda;
  }

  async fechar(id: string) {
    const comanda = await prisma.comanda.findUnique({ where: { id } });

    if (!comanda || comanda.status === "FECHADA") {
      throw new Error("COMANDA_INVALIDA_OU_ENCERRADA");
    }

    return await prisma.$transaction(async (tx) => {
      await tx.comanda.update({
        where: { id },
        data: {
          status: "FECHADA",
          fechadaEm: new Date(),
        },
      });

      await tx.mesa.update({
        where: { id: comanda.mesaId },
        data: { status: "DISPONIVEL" },
      });

      return { mensagem: "Comanda encerrada e mesa liberada." };
    });
  }
}
