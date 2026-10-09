import { FastifyRequest, FastifyReply } from "fastify";
import { UsuarioService } from "../services/usuario.service.js";

const usuarioService = new UsuarioService();

export class UsuarioController {
  async listar(request: FastifyRequest, reply: FastifyReply) {
    const usuarios = await usuarioService.listar();
    return reply.send(usuarios);
  }
}
