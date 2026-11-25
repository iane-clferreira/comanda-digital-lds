import { useState } from "react";
import { Utensils } from "lucide-react";
import styles from "./ProdutoImagem.module.css";

interface ProdutoImagemProps {
  imagem?: string | null;
  nome: string;
  className?: string;
  tamanhoIcone?: number;
}

// Mostra a foto do produto ou, na falta dela, um ícone sobre fundo neutro
export function ProdutoImagem({ imagem, nome, className = "", tamanhoIcone = 22 }: ProdutoImagemProps) {
  // Guarda qual endereço falhou: trocar a imagem volta a tentar carregar
  const [falhou, setFalhou] = useState<string | null>(null);

  if (!imagem || falhou === imagem) {
    return (
      <div className={`${styles.imagem} ${styles.vazia} ${className}`} aria-hidden>
        <Utensils size={tamanhoIcone} />
      </div>
    );
  }

  return (
    <img
      src={imagem}
      alt={nome}
      loading="lazy"
      className={`${styles.imagem} ${className}`}
      onError={() => setFalhou(imagem)}
    />
  );
}
