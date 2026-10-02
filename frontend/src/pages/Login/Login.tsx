import React, { useState } from "react";
import axios from "axios";
import { comandaService } from "../../Services/comandaService";

//Falta arruma a estrututura do projeto
interface LoginProps {
  onLoginSuccess: () => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCarregando(true);
    setErro("");

    try {
      await comandaService.login(email, senha);
      onLoginSuccess();
    } catch (err) {
      console.error(err);

      // Checagem para erros de API
      if (axios.isAxiosError(err)) {
        const mensagemApi = err.response?.data?.erro;
        setErro(
          typeof mensagemApi === "string"
            ? mensagemApi
            : "Falha na autenticação. Verifique os dados.",
        );
      } else {
        setErro("Ocorreu um erro inesperado.");
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f8fafc",
        padding: "16px",
      }}
    >
      <div
        style={{
          maxWidth: "380px",
          width: "100%",
          backgroundColor: "#ffffff",
          padding: "28px",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <h2
          style={{
            fontSize: "1.4rem",
            fontWeight: 700,
            color: "#0f172a",
            marginBottom: "6px",
          }}
        >
          Comanda Digital
        </h2>
        <p
          style={{
            fontSize: "0.85rem",
            color: "#64748b",
            marginBottom: "20px",
          }}
        >
          Entre com as suas credenciais para acessar o salão.
        </p>

        {erro && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              color: "#b91c1c",
              padding: "10px",
              borderRadius: "6px",
              fontSize: "0.85rem",
              marginBottom: "16px",
            }}
          >
            {erro}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "14px" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label
              style={{ fontSize: "0.85rem", fontWeight: 600, color: "#334155" }}
            >
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ex: garcom@restaurante.com"
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                outline: "none",
                fontSize: "0.9rem",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label
              style={{ fontSize: "0.85rem", fontWeight: 600, color: "#334155" }}
            >
              Senha
            </label>
            <input
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                outline: "none",
                fontSize: "0.9rem",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={carregando}
            style={{
              marginTop: "8px",
              padding: "12px",
              backgroundColor: "#0284c7",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: carregando ? "not-allowed" : "pointer",
            }}
          >
            {carregando ? "Entrando..." : "Entrar no Sistema"}
          </button>
        </form>
      </div>
    </div>
  );
}
