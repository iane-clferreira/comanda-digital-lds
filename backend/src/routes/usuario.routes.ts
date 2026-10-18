import { FastifyInstance } from "fastify";
import { UsuarioController } from "../controllers/usuario.controller.js";
import { AuthController } from "../controllers/auth.controller.js";
import { autenticar, autorizar } from "../middlewares/auth.js";

const usuarioController = new UsuarioController();
const authController = new AuthController();

export async function usuarioRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);
  app.addHook("preHandler", autorizar(["ADMIN"]));

  app.get("/usuarios", usuarioController.listar);
  // Cadastro de membros da equipe feito pelo administrador
  app.post("/usuarios", authController.registrar);
}
