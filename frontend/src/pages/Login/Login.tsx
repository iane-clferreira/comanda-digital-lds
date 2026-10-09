import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ChefHat, Eye, EyeOff, LayoutGrid, Lock, Mail, Settings } from "lucide-react";
import { rotaInicial, useAuth } from "../../contexts/auth";
import { Logo } from "../../components/Layout/AppLayout";
import { mensagemErro } from "../../utils/format";
import styles from "./Login.module.css";

const DESTAQUES = [
  { icone: LayoutGrid, texto: "Mapa do salão em tempo real" },
  { icone: ChefHat, texto: "Pedidos enviados direto para a cozinha" },
  { icone: Settings, texto: "Cardápio, mesas e equipe em um só lugar" },
];

export function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  if (usuario) {
    return <Navigate to={rotaInicial(usuario.funcao)} replace />;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCarregando(true);
    setErro("");

    try {
      const logado = await login(email, senha);
      const destino = (location.state as { from?: string } | null)?.from;
      navigate(destino ?? rotaInicial(logado.funcao), { replace: true });
    } catch (err) {
      setErro(mensagemErro(err, "Falha na autenticação. Verifique os dados."));
      setCarregando(false);
    }
  }

  return (
    <div className={styles.page}>
      <aside className={styles.brand}>
        <div className={styles.brandLogo}>
          <Logo />
        </div>
        <div className={styles.brandBody}>
          <h1>Atendimento mais ágil, do salão à cozinha.</h1>
          <p>Abra mesas, lance pedidos e acompanhe o preparo sem papel.</p>
          <ul>
            {DESTAQUES.map(({ icone: Icone, texto }) => (
              <li key={texto}>
                <span>
                  <Icone size={16} />
                </span>
                {texto}
              </li>
            ))}
          </ul>
        </div>
        <small>© {new Date().getFullYear()} ComandaDigital</small>
      </aside>

      <section className={styles.formArea}>
        <div className={styles.formCard}>
          <div className={styles.mobileLogo}>
            <Logo />
          </div>

          <header>
            <h2>Acesso ao sistema</h2>
            <p>Entre com suas credenciais. Seu perfil é identificado automaticamente.</p>
          </header>

          {erro && <div className="form-error">{erro}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="field">
              <label htmlFor="email">E-mail</label>
              <div className={styles.inputIcon}>
                <Mail size={18} />
                <input
                  id="email"
                  className="input"
                  type="email"
                  required
                  autoComplete="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@restaurante.com"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="senha">Senha</label>
              <div className={styles.inputIcon}>
                <Lock size={18} />
                <input
                  id="senha"
                  className="input"
                  type={mostrarSenha ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className={styles.toggleSenha}
                  onClick={() => setMostrarSenha((v) => !v)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  {mostrarSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              disabled={carregando}
            >
              {carregando ? "Entrando..." : "Entrar no sistema"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
