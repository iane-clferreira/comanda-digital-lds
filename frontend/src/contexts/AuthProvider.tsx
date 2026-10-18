import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { AuthContext } from "./auth";
import { comandaService } from "../Services/comandaService";
import { SESSAO_EXPIRADA_EVENT, TOKEN_KEY, USUARIO_KEY } from "../Services/api";
import type { UsuarioLogado } from "../types/usuario";

function lerUsuarioSalvo(): UsuarioLogado | null {
  if (!localStorage.getItem(TOKEN_KEY)) return null;
  try {
    const salvo = localStorage.getItem(USUARIO_KEY);
    return salvo ? JSON.parse(salvo) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(lerUsuarioSalvo);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USUARIO_KEY);
    setUsuario(null);
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    const { token, usuario: logado } = await comandaService.login(email, senha);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(logado));
    setUsuario(logado);
    return logado;
  }, []);

  useEffect(() => {
    window.addEventListener(SESSAO_EXPIRADA_EVENT, logout);
    return () => window.removeEventListener(SESSAO_EXPIRADA_EVENT, logout);
  }, [logout]);

  const value = useMemo(() => ({ usuario, login, logout }), [usuario, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
