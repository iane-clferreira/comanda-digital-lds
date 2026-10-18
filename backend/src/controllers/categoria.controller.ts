import { FastifyRequest, FastifyReply } from "fastify";
import { CategoriaService } from "../services/categoria.service.js";
import {
  categoriaParamSchema,
  criarCategoriaSchema,
} from "../validators/categoria.validator.js";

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

  async excluir(request: FastifyRequest, reply: FastifyReply) {
    const { id } = categoriaParamSchema.parse(request.params);

    try {
      await categoriaService.excluir(id);
      return reply.status(204).send();
    } catch (err: any) {
      if (err.message === "CATEGORIA_NAO_ENCONTRADA") {
        return reply.status(404).send({ erro: "Categoria não encontrada." });
      }
      if (err.message === "CATEGORIA_COM_PRODUTOS") {
        return reply.status(409).send({
          erro: "Esta categoria ainda possui produtos. Exclua ou mova os produtos antes.",
        });
      }
      throw err;
    }
  }
}
