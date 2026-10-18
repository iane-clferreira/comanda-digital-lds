import { FastifyInstance } from "fastify";
import { CategoriaController } from "../controllers/categoria.controller.js";
import { autenticar, autorizar } from "../middlewares/auth.js";

const categoriaController = new CategoriaController();

export async function categoriaRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);

  app.get("/categorias", categoriaController.listar);
  app.post("/categorias", { preHandler: [autorizar(["ADMIN"])] }, categoriaController.criar);
  app.delete("/categorias/:id", { preHandler: [autorizar(["ADMIN"])] }, categoriaController.excluir);
}
