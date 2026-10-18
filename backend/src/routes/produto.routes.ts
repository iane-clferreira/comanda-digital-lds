import { FastifyInstance } from "fastify";
import { ProdutoController } from "../controllers/produto.controller.js";
import { autenticar, autorizar } from "../middlewares/auth.js";

const produtoController = new ProdutoController();

export async function produtoRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);

  app.get("/produtos", produtoController.listar);
  app.post("/produtos", { preHandler: [autorizar(["ADMIN"])] }, produtoController.criar);
  app.put("/produtos/:id", { preHandler: [autorizar(["ADMIN"])] }, produtoController.atualizar);
  app.delete("/produtos/:id", { preHandler: [autorizar(["ADMIN"])] }, produtoController.excluir);
}
