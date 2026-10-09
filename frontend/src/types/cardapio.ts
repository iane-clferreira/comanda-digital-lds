export interface Categoria {
  id: string;
  nome: string;
  _count?: { produtos: number };
}

export interface Produto {
  id: string;
  nome: string;
  descricao?: string | null;
  // O Prisma serializa Decimal como string
  preco: number | string;
  disponivel: boolean;
  categoriaId: string;
  categoria?: Categoria;
}

export interface ItemCarrinho {
  produto: Produto;
  quantidade: number;
  observacao: string;
}
