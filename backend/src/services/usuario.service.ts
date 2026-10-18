import { prisma } from "../lib/prisma.js";

export class UsuarioService {
  async listar() {
    return await prisma.usuario.findMany({
      orderBy: { nome: "asc" },
      select: {
        id: true,
        nome: true,
        email: true,
        funcao: true,
        criadoEm: true,
      },
    });
  }
}
