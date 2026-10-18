import { Navigate, Outlet, useLocation } from "react-router-dom";
import { rotaInicial, useAuth } from "../contexts/auth";
import type { FuncaoUsuario } from "../types/usuario";

interface ProtectedRouteProps {
  perfis?: FuncaoUsuario[];
}

export function ProtectedRoute({ perfis }: ProtectedRouteProps) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Perfil sem acesso: manda para a tela inicial do próprio perfil
  if (perfis && !perfis.includes(usuario.funcao)) {
    return <Navigate to={rotaInicial(usuario.funcao)} replace />;
  }

  return <Outlet />;
}
