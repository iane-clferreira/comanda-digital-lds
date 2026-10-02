import { FastifyRequest, FastifyReply } from "fastify";
import { ProdutoService } from "../services/produto.service.js";
import {
  criarProdutoSchema,
  listarProdutosQuerySchema,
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
}
