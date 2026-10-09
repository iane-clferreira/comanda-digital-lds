export type FuncaoUsuario = "ADMIN" | "ATENDENTE" | "COZINHA";

export interface UsuarioLogado {
  id: string;
  nome: string;
  funcao: FuncaoUsuario;
}

export interface Usuario extends UsuarioLogado {
  email: string;
  criadoEm: string;
}

export const ROTULO_FUNCAO: Record<FuncaoUsuario, string> = {
  ADMIN: "Administrador",
  ATENDENTE: "Garçom",
  COZINHA: "Cozinha",
};
