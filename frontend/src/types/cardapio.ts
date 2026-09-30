export type CategoriaProduto = 'PRATOS' | 'ENTRADAS' | 'BEBIDAS' | 'SOBREMESAS';

export interface ProdutoCatalogo {
  id: string;
  nome: string;
  descricao?: string | null;
  preco: number;
  categoria: string;
}

export interface ItemCarrinho {
  produto: ProdutoCatalogo;
  quantidade: number;
  observacao?: string;
}