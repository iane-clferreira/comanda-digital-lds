import { NavLink, Outlet } from "react-router-dom";
import { ChefHat, LayoutGrid, LogOut, Settings, UtensilsCrossed } from "lucide-react";
import { useAuth } from "../../contexts/auth";
import { ROTULO_FUNCAO, type FuncaoUsuario } from "../../types/usuario";
import { iniciais } from "../../utils/format";
import styles from "./AppLayout.module.css";

const LINKS: Array<{
  to: string;
  rotulo: string;
  icone: typeof LayoutGrid;
  perfis: FuncaoUsuario[];
}> = [
  { to: "/mesas", rotulo: "Salão", icone: LayoutGrid, perfis: ["ATENDENTE", "ADMIN"] },
  { to: "/cozinha", rotulo: "Cozinha", icone: ChefHat, perfis: ["COZINHA", "ADMIN"] },
  { to: "/admin", rotulo: "Administração", icone: Settings, perfis: ["ADMIN"] },
];

export function Logo() {
  return (
    <span className={styles.logo}>
      <span className={styles.logoMark}>
        <UtensilsCrossed size={18} />
      </span>
      <span className={styles.logoText}>
        Comanda<strong>Digital</strong>
      </span>
    </span>
  );
}

export function AppLayout() {
  const { usuario, logout } = useAuth();

  if (!usuario) return null;

  const links = LINKS.filter((link) => link.perfis.includes(usuario.funcao));

  return (
    <div className={styles.shell}>
      <header className={`${styles.header} no-print`}>
        <div className={styles.headerInner}>
          <Logo />

          <nav className={styles.nav} aria-label="Navegação principal">
            {links.map(({ to, rotulo, icone: Icone }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
                }
              >
                <Icone size={16} />
                {rotulo}
              </NavLink>
            ))}
          </nav>

          <div className={styles.userArea}>
            <span className={styles.avatar} aria-hidden>
              {iniciais(usuario.nome)}
            </span>
            <span className={styles.userInfo}>
              <strong>{usuario.nome}</strong>
              <span>{ROTULO_FUNCAO[usuario.funcao]}</span>
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={logout}
              title="Sair"
              aria-label="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={`${styles.footer} no-print`}>
        <div className={styles.footerInner}>
          <span>
            <strong>ComandaDigital</strong> · Soluções inteligentes em hospitalidade
          </span>
          <span>© {new Date().getFullYear()} · v1.0</span>
        </div>
      </footer>
    </div>
  );
}
