import { FastifyRequest, FastifyReply } from "fastify";
import { CategoriaService } from "../services/categoria.service.js";
import { criarCategoriaSchema } from "../validators/categoria.validator.js";

const categoriaService = new CategoriaService();

export class CategoriaController {
  async listar(request: FastifyRequest, reply: FastifyReply) {
    const categorias = await categoriaService.listar();
    return reply.send(categorias);
  }

  async criar(request: FastifyRequest, reply: FastifyReply) {
    const dados = criarCategoriaSchema.parse(request.body);

    try {
      const categoria = await categoriaService.criar(dados);
      return reply.status(201).send(categoria);
    } catch (err: any) {
      if (err.message === "CATEGORIA_JA_EXISTE") {
        return reply
          .status(409)
          .send({ erro: "Já existe uma categoria com este nome." });
      }
      throw err;
    }
  }
}
