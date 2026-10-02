import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import {
  RegistroUsuarioInput,
  LoginUsuarioInput,
} from "../validators/auth.validator.js";

export class AuthService {
  async registrar(dados: RegistroUsuarioInput) {
    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email: dados.email },
    });

    if (usuarioExistente) {
      throw new Error("EMAIL_JA_REGISTRADO");
    }

    const senhaHash = await bcrypt.hash(dados.senha, 8);

    return await prisma.usuario.create({
      data: {
        nome: dados.nome,
        email: dados.email,
        senhaHash,
        funcao: dados.funcao,
      },
      select: {
        id: true,
        nome: true,
        email: true,
        funcao: true,
        criadoEm: true,
      },
    });
  }

  async autenticar(dados: LoginUsuarioInput) {
    const usuario = await prisma.usuario.findUnique({
      where: { email: dados.email },
    });

    if (!usuario) {
      throw new Error("CREDENCIAIS_INVALIDAS");
    }

    const senhaValida = await bcrypt.compare(dados.senha, usuario.senhaHash);
    if (!senhaValida) {
      throw new Error("CREDENCIAIS_INVALIDAS");
    }

    return usuario;
  }
}
