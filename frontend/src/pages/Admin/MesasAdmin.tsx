import { useState, type FormEvent } from "react";
import { Armchair, Plus, Trash } from "lucide-react";
import { Modal } from "../../components/Modal/Modal";
import { useToast } from "../../contexts/toast";
import { useAoMontar } from "../../hooks/usePolling";
import { adminService } from "../../Services/adminService";
import { comandaService } from "../../Services/comandaService";
import type { Mesa } from "../../types/mesa";
import { formatarMesa, mensagemErro } from "../../utils/format";
import styles from "./Admin.module.css";

export function MesasAdmin() {
  const { mostrar } = useToast();
  const [mesas, setMesas] = useState<Mesa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [numero, setNumero] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [paraExcluir, setParaExcluir] = useState<Mesa | null>(null);
  const [excluindo, setExcluindo] = useState(false);

  const proximoNumero = mesas.reduce((max, m) => Math.max(max, m.numero), 0) + 1;

  async function carregar() {
    try {
      setMesas(await comandaService.listarMesas());
    } catch (err) {
      mostrar(mensagemErro(err, "Erro ao carregar as mesas."), "erro");
    } finally {
      setCarregando(false);
    }
  }

  useAoMontar(carregar);

  async function handleCriar(e: FormEvent) {
    e.preventDefault();
    const valor = Number(numero || proximoNumero);
    if (!Number.isInteger(valor) || valor <= 0) {
      setErro("Informe um número inteiro maior que zero.");
      return;
    }

    setSalvando(true);
    setErro("");
    try {
      await adminService.criarMesa(valor);
      mostrar(`${formatarMesa(valor)} cadastrada.`);
      setNumero("");
      await carregar();
    } catch (err) {
      setErro(mensagemErro(err, "Não foi possível cadastrar a mesa."));
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir() {
    if (!paraExcluir) return;
    setExcluindo(true);
    try {
      await adminService.excluirMesa(paraExcluir.id);
      mostrar(`${formatarMesa(paraExcluir.numero)} excluída.`, "info");
      setParaExcluir(null);
      await carregar();
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível excluir a mesa."), "erro");
    } finally {
      setExcluindo(false);
    }
  }

  const ocupadas = mesas.filter((m) => m.status === "OCUPADA").length;

  return (
    <div className={styles.mesasLayout}>
      <form className={`card ${styles.painel}`} onSubmit={handleCriar}>
        <div>
          <h2>Nova mesa</h2>
          <p>Mesas cadastradas aparecem imediatamente no salão dos garçons.</p>
        </div>
        {erro && <div className="form-error">{erro}</div>}
        <div className="field">
          <label htmlFor="numero-mesa">Número da mesa</label>
          <input
            id="numero-mesa"
            className="input"
            type="number"
            min={1}
            step={1}
            placeholder={String(proximoNumero)}
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={salvando || carregando}>
          <Plus size={16} />
          {salvando ? "Cadastrando..." : `Cadastrar ${formatarMesa(Number(numero) || proximoNumero)}`}
        </button>
      </form>

      <section>
        <p className={styles.contagem}>
          {mesas.length} {mesas.length === 1 ? "mesa cadastrada" : "mesas cadastradas"} · {ocupadas}{" "}
          {ocupadas === 1 ? "ocupada" : "ocupadas"} agora
        </p>

        {carregando ? (
          <div className="empty-state">Carregando mesas...</div>
        ) : mesas.length === 0 ? (
          <div className="empty-state card">
            <Armchair size={32} />
            <strong>Nenhuma mesa cadastrada</strong>
            <span>Use o formulário ao lado para cadastrar a primeira.</span>
          </div>
        ) : (
          <div className={styles.mesasGrid}>
            {mesas.map((mesa) => (
              <div key={mesa.id} className={`card ${styles.mesaItem}`}>
                <div className={styles.mesaItemTopo}>
                  <strong>{formatarMesa(mesa.numero)}</strong>
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={mesa.status === "OCUPADA"}
                    title={
                      mesa.status === "OCUPADA"
                        ? "Encerre a conta antes de excluir"
                        : `Excluir ${formatarMesa(mesa.numero)}`
                    }
                    aria-label={`Excluir ${formatarMesa(mesa.numero)}`}
                    onClick={() => setParaExcluir(mesa)}
                  >
                    <Trash size={16} />
                  </button>
                </div>
                <span
                  className={`badge ${mesa.status === "OCUPADA" ? "badge-danger" : "badge-success"}`}
                >
                  {mesa.status === "OCUPADA" ? "Ocupada" : "Disponível"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {paraExcluir && (
        <Modal
          titulo={`Excluir ${formatarMesa(paraExcluir.numero)}?`}
          descricao="A mesa deixará de aparecer no salão. O histórico de comandas dela é mantido."
          onClose={() => setParaExcluir(null)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setParaExcluir(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={excluindo}
                onClick={() => void handleExcluir()}
              >
                {excluindo ? "Excluindo..." : "Excluir mesa"}
              </button>
            </>
          }
        />
      )}
    </div>
  );
}
