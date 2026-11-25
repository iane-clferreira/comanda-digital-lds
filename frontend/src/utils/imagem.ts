const LADO_MAXIMO = 640;
const QUALIDADE = 0.82;
const TAMANHO_MAXIMO_ARQUIVO = 10 * 1024 * 1024;

// Reduz a imagem escolhida e devolve um data URL JPEG leve o bastante para salvar no banco
export async function redimensionarImagem(arquivo: File): Promise<string> {
  if (!arquivo.type.startsWith("image/")) {
    throw new Error("Escolha um arquivo de imagem (JPG, PNG ou WebP).");
  }
  if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO) {
    throw new Error("A imagem deve ter no máximo 10 MB.");
  }

  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const elemento = new Image();
      elemento.onload = () => resolve(elemento);
      elemento.onerror = () => reject(new Error("Não foi possível ler esta imagem."));
      elemento.src = url;
    });

    const escala = Math.min(1, LADO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
    const largura = Math.round(img.naturalWidth * escala);
    const altura = Math.round(img.naturalHeight * escala);

    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = altura;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Seu navegador não suporta o processamento de imagens.");

    // Fundo branco para imagens com transparência (o JPEG não tem canal alfa)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, largura, altura);
    ctx.drawImage(img, 0, 0, largura, altura);

    return canvas.toDataURL("image/jpeg", QUALIDADE);
  } finally {
    URL.revokeObjectURL(url);
  }
}
