import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { BookOpen, ImagePlus, Pencil, Plus, Tag, Trash } from "lucide-react";
import { Modal } from "../../components/Modal/Modal";
import { ProdutoImagem } from "../../components/ProdutoImagem/ProdutoImagem";
import { useToast } from "../../contexts/toast";
import { useAoMontar } from "../../hooks/usePolling";
import { adminService } from "../../Services/adminService";
import { comandaService } from "../../Services/comandaService";
import type { Categoria, Produto } from "../../types/cardapio";
import { formatarMoeda, mensagemErro } from "../../utils/format";
import { redimensionarImagem } from "../../utils/imagem";
import styles from "./Admin.module.css";

interface FormProduto {
  nome: string;
  descricao: string;
  preco: string;
  categoriaId: string;
  imagem: string | null;
}

const FORM_VAZIO: FormProduto = {
  nome: "",
  descricao: "",
  preco: "",
  categoriaId: "",
  imagem: null,
};

export function ProdutosAdmin() {
  const { mostrar } = useToast();
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");

  // null = modal fechado; "novo" = criação; Produto = edição
  const [editando, setEditando] = useState<Produto | "novo" | null>(null);
  const [form, setForm] = useState<FormProduto>(FORM_VAZIO);
  const [processandoImagem, setProcessandoImagem] = useState(false);
  const inputImagemRef = useRef<HTMLInputElement>(null);
  const [categoriasAbertas, setCategoriasAbertas] = useState(false);
  const [nomeCategoria, setNomeCategoria] = useState("");
  const [paraExcluir, setParaExcluir] = useState<Produto | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState("");

  async function carregar() {
    try {
      const [dadosProdutos, dadosCategorias] = await Promise.all([
        adminService.listarProdutos(),
        comandaService.listarCategorias(),
      ]);
      setProdutos(dadosProdutos);
      setCategorias(dadosCategorias);
    } catch (err) {
      mostrar(mensagemErro(err, "Erro ao carregar o cardápio."), "erro");
    } finally {
      setCarregando(false);
    }
  }

  useAoMontar(carregar);

  const termo = busca.trim().toLowerCase();
  const filtrados = produtos.filter(
    (p) =>
      (!termo || p.nome.toLowerCase().includes(termo)) &&
      (!filtroCategoria || p.categoriaId === filtroCategoria),
  );

  function abrirNovo() {
    setForm({ ...FORM_VAZIO, categoriaId: categorias[0]?.id ?? "" });
    setErroForm("");
    setEditando("novo");
  }

  function abrirEdicao(produto: Produto) {
    setForm({
      nome: produto.nome,
      descricao: produto.descricao ?? "",
      preco: String(Number(produto.preco)).replace(".", ","),
      categoriaId: produto.categoriaId,
      imagem: produto.imagem ?? null,
    });
    setErroForm("");
    setEditando(produto);
  }

  async function escolherImagem(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    // Permite escolher o mesmo arquivo de novo depois de remover
    e.target.value = "";
    if (!arquivo) return;

    setProcessandoImagem(true);
    setErroForm("");
    try {
      const imagem = await redimensionarImagem(arquivo);
      setForm((atual) => ({ ...atual, imagem }));
    } catch (err) {
      setErroForm(err instanceof Error ? err.message : "Não foi possível usar esta imagem.");
    } finally {
      setProcessandoImagem(false);
    }
  }

  async function salvarProduto(e: FormEvent) {
    e.preventDefault();
    const preco = Number(form.preco.replace(",", "."));
    if (!Number.isFinite(preco) || preco <= 0) {
      setErroForm("Informe um preço válido, maior que zero.");
      return;
    }

    setSalvando(true);
    setErroForm("");
    const dados = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim() || null,
      imagem: form.imagem,
      preco,
      categoriaId: form.categoriaId,
    };

    try {
      if (editando === "novo") {
        await adminService.criarProduto({ ...dados, descricao: dados.descricao ?? undefined });
        mostrar(`"${dados.nome}" adicionado ao cardápio.`);
      } else if (editando) {
        await adminService.atualizarProduto(editando.id, dados);
        mostrar(`"${dados.nome}" atualizado.`);
      }
      setEditando(null);
      await carregar();
    } catch (err) {
      setErroForm(mensagemErro(err, "Não foi possível salvar o produto."));
    } finally {
      setSalvando(false);
    }
  }

  async function alternarDisponivel(produto: Produto) {
    try {
      await adminService.atualizarProduto(produto.id, { disponivel: !produto.disponivel });
      setProdutos((atual) =>
        atual.map((p) => (p.id === produto.id ? { ...p, disponivel: !p.disponivel } : p)),
      );
      mostrar(
        produto.disponivel
          ? `"${produto.nome}" removido do cardápio dos garçons.`
          : `"${produto.nome}" disponível novamente.`,
        "info",
      );
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível alterar a disponibilidade."), "erro");
    }
  }

  async function excluirProduto() {
    if (!paraExcluir) return;
    setSalvando(true);
    try {
      await adminService.excluirProduto(paraExcluir.id);
      mostrar(`"${paraExcluir.nome}" excluído do cardápio.`, "info");
      setParaExcluir(null);
      await carregar();
    } catch (err) {
      mostrar(mensagemErro(err, "Não foi possível excluir o produto."), "erro");
    } finally {
      setSalvando(false);
    }
  }

  async function excluirCategoria(categoria: Categoria) {
    setErroForm("");
    try {
      await adminService.excluirCategoria(categoria.id);
      mostrar(`Categoria "${categoria.nome}" excluída.`, "info");
      if (filtroCategoria === categoria.id) setFiltroCategoria("");
      await carregar();
    } catch (err) {
      setErroForm(mensagemErro(err, "Não foi possível excluir a categoria."));
    }
  }

  async function salvarCategoria(e: FormEvent) {
    e.preventDefault();
    if (!nomeCategoria.trim()) return;
    setSalvando(true);
    setErroForm("");
    try {
      const categoria = await adminService.criarCategoria(nomeCategoria.trim());
      mostrar(`Categoria "${categoria.nome}" criada.`);
      setNomeCategoria("");
      await carregar();
    } catch (err) {
      setErroForm(mensagemErro(err, "Não foi possível criar a categoria."));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <div className={styles.toolbar}>
        <input
          className={`input ${styles.busca}`}
          type="search"
          placeholder="Buscar produto..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select
          className="input"
          value={filtroCategoria}
          onChange={(e) => setFiltroCategoria(e.target.value)}
          aria-label="Filtrar por categoria"
        >
          <option value="">Todas as categorias</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
        <div className={styles.toolbarAcoes}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setErroForm("");
              setNomeCategoria("");
              setCategoriasAbertas(true);
            }}
          >
            <Tag size={16} /> Categorias
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={abrirNovo}
            disabled={categorias.length === 0}
            title={categorias.length === 0 ? "Crie uma categoria primeiro" : undefined}
          >
            <Plus size={16} /> Novo produto
          </button>
        </div>
      </div>

      <div className={`card ${styles.tabelaWrap}`}>
        {carregando ? (
          <div className="empty-state">Carregando produtos...</div>
        ) : filtrados.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={32} />
            <strong>Nenhum produto encontrado</strong>
            <span>Cadastre produtos para que apareçam no cardápio dos garçons.</span>
          </div>
        ) : (
          <table className={styles.tabela}>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th className={styles.direita}>Preço</th>
                <th>Disponibilidade</th>
                <th className={styles.direita}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((produto) => (
                <tr key={produto.id}>
                  <td className={produto.disponivel ? "" : styles.indisponivel}>
                    <div className={styles.produtoCelula}>
                      <ProdutoImagem
                        imagem={produto.imagem}
                        nome={produto.nome}
                        className={styles.miniatura}
                        tamanhoIcone={18}
                      />
                      <div className={styles.nomeCelula}>
                        <strong>{produto.nome}</strong>
                        {produto.descricao && <span>{produto.descricao}</span>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{produto.categoria?.nome}</span>
                  </td>
                  <td className={`${styles.direita} tabular`}>{formatarMoeda(produto.preco)}</td>
                  <td>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={produto.disponivel}
                      className={`${styles.switch} ${produto.disponivel ? styles.switchLigado : ""}`}
                      onClick={() => void alternarDisponivel(produto)}
                    >
                      <span className={styles.switchTrilho} />
                      {produto.disponivel ? "Disponível" : "Indisponível"}
                    </button>
                  </td>
                  <td className={styles.direita}>
                    <span className={styles.acoesCelula}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => abrirEdicao(produto)}
                      >
                        <Pencil size={14} /> Editar
                      </button>
                      <button
                        type="button"
                        className={`icon-btn ${styles.botaoExcluir}`}
                        onClick={() => setParaExcluir(produto)}
                        aria-label={`Excluir ${produto.nome}`}
                        title="Excluir produto"
                      >
                        <Trash size={16} />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editando && (
        <Modal
          titulo={editando === "novo" ? "Novo produto" : "Editar produto"}
          largura={520}
          onClose={() => setEditando(null)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setEditando(null)}>
                Cancelar
              </button>
              <button
                type="submit"
                form="form-produto"
                className="btn btn-primary"
                disabled={salvando || processandoImagem}
              >
                {salvando ? "Salvando..." : "Salvar produto"}
              </button>
            </>
          }
        >
          <form onSubmit={salvarProduto} className={styles.formGrid} id="form-produto">
            {erroForm && <div className={`form-error ${styles.inteiro}`}>{erroForm}</div>}
            <div className={`field ${styles.inteiro}`}>
              <label>Imagem</label>
              <div className={styles.imagemCampo}>
                <ProdutoImagem
                  imagem={form.imagem}
                  nome={form.nome || "Pré-visualização"}
                  className={styles.imagemPreview}
                  tamanhoIcone={28}
                />
                <div className={styles.imagemAcoes}>
                  <input
                    ref={inputImagemRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => void escolherImagem(e)}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={processandoImagem}
                    onClick={() => inputImagemRef.current?.click()}
                  >
                    <ImagePlus size={14} />
                    {processandoImagem
                      ? "Processando..."
                      : form.imagem
                        ? "Trocar imagem"
                        : "Escolher imagem"}
                  </button>
                  {form.imagem && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setForm({ ...form, imagem: null })}
                    >
                      <Trash size={14} /> Remover
                    </button>
                  )}
                  <small className="muted">JPG, PNG ou WebP. A imagem é reduzida automaticamente.</small>
                </div>
              </div>
            </div>
            <div className={`field ${styles.inteiro}`}>
              <label htmlFor="nome">Nome</label>
              <input
                id="nome"
                className="input"
                required
                autoFocus
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />
            </div>
            <div className={`field ${styles.inteiro}`}>
              <label htmlFor="descricao">Descrição</label>
              <textarea
                id="descricao"
                className="input"
                rows={2}
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="preco">Preço (R$)</label>
              <input
                id="preco"
                className="input"
                required
                inputMode="decimal"
                placeholder="0,00"
                value={form.preco}
                onChange={(e) => setForm({ ...form, preco: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="categoria">Categoria</label>
              <select
                id="categoria"
                className="input"
                required
                value={form.categoriaId}
                onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </Modal>
      )}

      {paraExcluir && (
        <Modal
          titulo={`Excluir "${paraExcluir.nome}"?`}
          descricao="O produto sai do cardápio. Pedidos antigos que o contêm continuam no histórico."
          onClose={() => setParaExcluir(null)}
          acoes={
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setParaExcluir(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={salvando}
                onClick={() => void excluirProduto()}
              >
                {salvando ? "Excluindo..." : "Excluir produto"}
              </button>
            </>
          }
        />
      )}

      {categoriasAbertas && (
        <Modal
          titulo="Categorias"
          descricao="As categorias organizam o cardápio dos garçons."
          onClose={() => setCategoriasAbertas(false)}
          acoes={
            <button type="button" className="btn btn-secondary" onClick={() => setCategoriasAbertas(false)}>
              Fechar
            </button>
          }
        >
          {erroForm && <div className="form-error">{erroForm}</div>}

          <form onSubmit={salvarCategoria} className={styles.categoriaForm}>
            <input
              className="input"
              required
              autoFocus
              aria-label="Nome da nova categoria"
              placeholder="Nova categoria (ex: Sobremesas)"
              value={nomeCategoria}
              onChange={(e) => setNomeCategoria(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={salvando}>
              <Plus size={16} /> Adicionar
            </button>
          </form>

          {categorias.length === 0 ? (
            <p className="muted">Nenhuma categoria cadastrada.</p>
          ) : (
            <ul className={styles.categoriaLista}>
              {categorias.map((categoria) => {
                const qtd = categoria._count?.produtos ?? 0;
                return (
                  <li key={categoria.id}>
                    <div>
                      <strong>{categoria.nome}</strong>
                      <small>
                        {qtd} {qtd === 1 ? "produto" : "produtos"}
                      </small>
                    </div>
                    <button
                      type="button"
                      className={`icon-btn ${styles.botaoExcluir}`}
                      disabled={qtd > 0}
                      title={
                        qtd > 0
                          ? "Exclua ou mova os produtos desta categoria antes"
                          : `Excluir ${categoria.nome}`
                      }
                      aria-label={`Excluir categoria ${categoria.nome}`}
                      onClick={() => void excluirCategoria(categoria)}
                    >
                      <Trash size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
