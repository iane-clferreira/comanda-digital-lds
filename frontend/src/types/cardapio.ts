export type CategoriaProduto = 'ENTRADAS' | 'PRATOS' | 'BEBIDAS' | 'SOBREMESAS';

export interface ProdutoCatalogo {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  categoria: CategoriaProduto;
}

export interface ItemCarrinho {
  produto: ProdutoCatalogo;
  quantidade: number;
  observacao?: string;
}