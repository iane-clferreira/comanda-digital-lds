import { useEffect, useRef, useState } from "react";

// Executa `carregar` ao montar e depois a cada `intervaloMs`
export function usePolling(carregar: () => unknown, intervaloMs: number) {
  const ref = useRef(carregar);

  useEffect(() => {
    ref.current = carregar;
  });

  useEffect(() => {
    void ref.current();
    const id = window.setInterval(() => void ref.current(), intervaloMs);
    return () => window.clearInterval(id);
  }, [intervaloMs]);
}

// Executa `carregar` uma única vez, ao montar o componente
export function useAoMontar(carregar: () => unknown) {
  const ref = useRef(carregar);

  useEffect(() => {
    ref.current = carregar;
  });

  useEffect(() => {
    void ref.current();
  }, []);
}

// Relógio que atualiza periodicamente, para exibir tempos decorridos
export function useAgora(intervaloMs = 30000) {
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setAgora(Date.now()), intervaloMs);
    return () => window.clearInterval(id);
  }, [intervaloMs]);

  return agora;
}
