import { useState, type FormEvent } from "react";
import { Plus, Users } from "lucide-react";
import { Modal } from "../../components/Modal/Modal";
import { useToast } from "../../contexts/toast";
import { useAoMontar } from "../../hooks/usePolling";
import { adminService, type UsuarioInput } from "../../Services/adminService";
import { ROTULO_FUNCAO, type FuncaoUsuario, type Usuario } from "../../types/usuario";
import { formatarData, mensagemErro } from "../../utils/format";
import styles from "./Admin.module.css";

const CLASSE_FUNCAO: Record<FuncaoUsuario, string> = {
  ADMIN: "badge-info",
  ATENDENTE: "badge-success",
  COZINHA: "badge-warning",
};

const FORM_VAZIO: UsuarioInput = { nome: "", email: "", senha: "", funcao: "ATENDENTE" };

export function EquipeAdmin() {
  const { mostrar } = useToast();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<UsuarioInput>(FORM_VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function carregar() {
    try {
      setUsuarios(await adminService.listarUsuarios());
    } catch (err) {
      mostrar(mensagemErro(err, "Erro ao carregar a equipe."), "erro");
    } finally {
      setCarregando(false);
    }
  }

  useAoMontar(carregar);

  function abrirModal() {
    setForm(FORM_VAZIO);
    setErro("");
    setModalAberto(true);
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await adminService.criarUsuario({ ...form, nome: form.nome.trim(), email: form.email.trim() });
      mostrar(`${form.nome.trim()} adicionado(a) à equipe.`);
      setModalAberto(false);
      await carregar();
    } catch (err) {
      setErro(mensagemErro(err, "Não foi possível cadastrar o membro."));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        <p className="muted">
          {usuarios.length} {usuarios.length === 1 ? "pessoa" : "pessoas"} com acesso ao sistema
        </p>
        <div className={styles.toolbarAcoes}>
          <button type="button" className="btn btn-primary" onClick={abrirModal}>
            <Plus size={16} /> Novo membro
          </button>
        </div>
      </div>

      <div className={`card ${styles.tabelaWrap}`}>
        {carregando ? (
          <div className="empty-state">Carregando equipe...</div>
        ) : usuarios.length === 0 ? (
          <div className="empty-state">
            <Users size={32} />
            <strong>Nenhum membro cadastrado</strong>
          </div>
        ) : (
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
                <th className={styles.direita}>Cadastrado em</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.nome}</strong>
                  </td>
                  <td className="muted">{u.email}</td>
                  <td>
                    <span className={`badge ${CLASSE_FUNCAO[u.funcao]}`}>{ROTULO_FUNCAO[u.funcao]}</span>
                  </td>
                  <td className={`${styles.direita} tabular muted`}>{formatarData(u.criadoEm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalAberto && (
        <Modal
          titulo="Novo membro da equipe"
          descricao="A pessoa poderá entrar no sistema com o e-mail e a senha definidos aqui."
          largura={520}
          onClose={() => setModalAberto(false)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setModalAberto(false)}>
                Cancelar
              </button>
              <button type="submit" form="form-usuario" className="btn btn-primary" disabled={salvando}>
                {salvando ? "Salvando..." : "Cadastrar"}
              </button>
            </>
          }
        >
          <form id="form-usuario" className={styles.formGrid} onSubmit={handleSalvar}>
            {erro && <div className={`form-error ${styles.inteiro}`}>{erro}</div>}
            <div className={`field ${styles.inteiro}`}>
              <label htmlFor="nome-usuario">Nome</label>
              <input
                id="nome-usuario"
                className="input"
                required
                minLength={2}
                autoFocus
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </div>
            <div className={`field ${styles.inteiro}`}>
              <label htmlFor="email-usuario">E-mail</label>
              <input
                id="email-usuario"
                className="input"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="senha-usuario">Senha inicial</label>
              <input
                id="senha-usuario"
                className="input"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Mínimo 6 caracteres"
                value={form.senha}
                onChange={(e) => setForm({ ...form, senha: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="funcao-usuario">Perfil</label>
              <select
                id="funcao-usuario"
                className="input"
                value={form.funcao}
                onChange={(e) => setForm({ ...form, funcao: e.target.value as FuncaoUsuario })}
              >
                {(Object.keys(ROTULO_FUNCAO) as FuncaoUsuario[]).map((f) => (
                  <option key={f} value={f}>
                    {ROTULO_FUNCAO[f]}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
