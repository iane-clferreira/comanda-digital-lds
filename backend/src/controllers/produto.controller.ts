import { FastifyRequest, FastifyReply } from "fastify";
import { ProdutoService } from "../services/produto.service.js";
import {
  atualizarProdutoSchema,
  criarProdutoSchema,
  listarProdutosQuerySchema,
  produtoParamSchema,
} from "../validators/produto.validator.js";

const produtoService = new ProdutoService();

export class ProdutoController {
  async listar(request: FastifyRequest, reply: FastifyReply) {
    const filtros = listarProdutosQuerySchema.parse(request.query);
    const produtos = await produtoService.listar(filtros);
    return reply.send(produtos);
  }

  async criar(request: FastifyRequest, reply: FastifyReply) {
    const dados = criarProdutoSchema.parse(request.body);
    const produto = await produtoService.criar(dados);
    return reply.status(201).send(produto);
  }

  async atualizar(request: FastifyRequest, reply: FastifyReply) {
    const { id } = produtoParamSchema.parse(request.params);
    const dados = atualizarProdutoSchema.parse(request.body);

    try {
      const produto = await produtoService.atualizar(id, dados);
      return reply.send(produto);
    } catch (err: any) {
      if (err.message === "PRODUTO_NAO_ENCONTRADO") {
        return reply.status(404).send({ erro: "Produto não encontrado." });
      }
      throw err;
    }
  }

  async excluir(request: FastifyRequest, reply: FastifyReply) {
    const { id } = produtoParamSchema.parse(request.params);

    try {
      await produtoService.excluir(id);
      return reply.status(204).send();
    } catch (err: any) {
      if (err.message === "PRODUTO_NAO_ENCONTRADO") {
        return reply.status(404).send({ erro: "Produto não encontrado." });
      }
      throw err;
    }
  }
}
