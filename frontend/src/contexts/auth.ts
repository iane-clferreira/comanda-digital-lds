import { createContext, useContext } from "react";
import type { FuncaoUsuario, UsuarioLogado } from "../types/usuario";

export interface AuthContextValue {
  usuario: UsuarioLogado | null;
  login: (email: string, senha: string) => Promise<UsuarioLogado>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  return ctx;
}

// Tela inicial de cada perfil após o login
export function rotaInicial(funcao: FuncaoUsuario) {
  if (funcao === "COZINHA") return "/cozinha";
  if (funcao === "ADMIN") return "/admin";
  return "/mesas";
}
