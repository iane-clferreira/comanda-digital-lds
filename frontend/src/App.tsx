import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/Layout/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { rotaInicial, useAuth } from "./contexts/auth";
import { Login } from "./pages/Login/Login";
import { Mesas } from "./pages/Mesas/Mesas";
import { Comanda } from "./pages/Comanda/Comanda";
import { Cardapio } from "./pages/Cardapio/Cardapio";
import { Cozinha } from "./pages/Cozinha/Cozinha";
import { AdminLayout } from "./pages/Admin/AdminLayout";
import { ProdutosAdmin } from "./pages/Admin/ProdutosAdmin";
import { MesasAdmin } from "./pages/Admin/MesasAdmin";
import { EquipeAdmin } from "./pages/Admin/EquipeAdmin";

function RedirecionarInicio() {
  const { usuario } = useAuth();
  return <Navigate to={usuario ? rotaInicial(usuario.funcao) : "/login"} replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Salão: garçom e administrador */}
          <Route element={<ProtectedRoute perfis={["ATENDENTE", "ADMIN"]} />}>
            <Route path="mesas" element={<Mesas />} />
            <Route path="comandas/:comandaId" element={<Comanda />} />
            <Route path="comandas/:comandaId/cardapio" element={<Cardapio />} />
          </Route>

          {/* Cozinha: cozinha e administrador */}
          <Route element={<ProtectedRoute perfis={["COZINHA", "ADMIN"]} />}>
            <Route path="cozinha" element={<Cozinha />} />
          </Route>

          {/* Administração */}
          <Route element={<ProtectedRoute perfis={["ADMIN"]} />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="produtos" replace />} />
              <Route path="produtos" element={<ProdutosAdmin />} />
              <Route path="mesas" element={<MesasAdmin />} />
              <Route path="equipe" element={<EquipeAdmin />} />
            </Route>
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<RedirecionarInicio />} />
    </Routes>
  );
}

export default App;
