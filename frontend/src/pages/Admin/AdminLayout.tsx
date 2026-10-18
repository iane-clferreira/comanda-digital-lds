import { NavLink, Outlet } from "react-router-dom";
import { Armchair, BookOpen, Users } from "lucide-react";
import { PageHeader } from "../../components/PageHeader/PageHeader";
import styles from "./Admin.module.css";

const ABAS = [
  { to: "produtos", rotulo: "Cardápio", icone: BookOpen },
  { to: "mesas", rotulo: "Mesas", icone: Armchair },
  { to: "equipe", rotulo: "Equipe", icone: Users },
];

export function AdminLayout() {
  return (
    <>
      <PageHeader
        titulo="Administração"
        descricao="Gerencie o cardápio, as mesas do salão e a equipe."
      />

      <nav className={styles.abas} aria-label="Seções da administração">
        {ABAS.map(({ to, rotulo, icone: Icone }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `${styles.aba} ${isActive ? styles.abaAtiva : ""}`}
          >
            <Icone size={16} />
            {rotulo}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </>
  );
}
