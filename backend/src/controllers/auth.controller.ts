import { FastifyRequest, FastifyReply } from "fastify";
import { AuthService } from "../services/auth.service.js";
import {
  registroUsuarioSchema,
  loginUsuarioSchema,
} from "../validators/auth.validator.js";

const authService = new AuthService();

export class AuthController {
  async registrar(request: FastifyRequest, reply: FastifyReply) {
    const dados = registroUsuarioSchema.parse(request.body);

    try {
      const usuario = await authService.registrar(dados);
      return reply.status(201).send(usuario);
    } catch (err: any) {
      if (err.message === "EMAIL_JA_REGISTRADO") {
        return reply
          .status(409)
          .send({ erro: "Este endereço de e-mail já se encontra registado." });
      }
      throw err;
    }
  }

  async login(request: FastifyRequest, reply: FastifyReply) {
    const dados = loginUsuarioSchema.parse(request.body);

    try {
      const usuario = await authService.autenticar(dados);
      const token = request.server.jwt.sign(
        { funcao: usuario.funcao },
        { sub: usuario.id, expiresIn: "1d" },
      );

      return reply.send({
        token,
        usuario: { id: usuario.id, nome: usuario.nome, funcao: usuario.funcao },
      });
    } catch (err: any) {
      if (err.message === "CREDENCIAIS_INVALIDAS") {
        return reply
          .status(401)
          .send({ erro: "E-mail ou senha incorretos." });
      }
      throw err;
    }
  }
}
