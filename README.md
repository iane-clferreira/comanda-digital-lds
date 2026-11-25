# ComandaDigital

Sistema web de comanda digital para restaurantes. Garçons abrem mesas e lançam pedidos pelo cardápio digital, a cozinha acompanha a produção em um painel e o administrador gerencia o cardápio, as mesas e a equipe.

## Funcionalidades

Cada perfil de usuário acessa apenas as telas que lhe dizem respeito.

| Perfil | Telas | O que faz |
|---|---|---|
| **Garçom** (`ATENDENTE`) | Salão, Comanda, Cardápio | Abre mesas, lança pedidos, marca pedidos como entregues e encerra a conta |
| **Cozinha** (`COZINHA`) | Cozinha | Acompanha os pedidos e avança o status: na fila → em preparo → pronto |
| **Administrador** (`ADMIN`) | Todas, mais Administração | Cadastra, edita e exclui produtos, categorias e mesas; cadastra membros da equipe |

### Fluxo de atendimento

1. O garçom escolhe uma mesa livre no **Salão** e abre a mesa. Uma comanda é criada em seu nome.
2. Ele é levado direto ao **Cardápio**, monta o pedido (com observações por item) e envia para a cozinha.
3. A **Cozinha** vê o pedido na fila, inicia o preparo e o marca como pronto.
4. O pedido aparece no painel **Prontos para servir**, no topo do Salão. O garçom leva à mesa e clica em **Servido**. Isso também pode ser feito na própria comanda ou, pela cozinha, na coluna "Prontos".
5. Ao final, o garçom **encerra a conta**: a comanda é fechada e a mesa volta a ficar disponível.

As telas de Salão, Comanda e Cozinha se atualizam sozinhas a cada 10–15 segundos.

## Tecnologias

| Camada | Stack |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, React Router 7, Axios, CSS Modules, lucide-react |
| Backend | Node.js, Fastify 5, TypeScript, Prisma 6, Zod, JWT (`@fastify/jwt`), bcryptjs |
| Banco de dados | PostgreSQL 16, via Docker Compose |

## Estrutura do projeto

```
comanda-digital-lds/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # modelos do banco
│   │   ├── migrations/         # histórico de migrações
│   │   └── seed.ts             # dados iniciais (usuários, mesas, produtos)
│   ├── src/
│   │   ├── routes/             # definição das rotas e permissões
│   │   ├── controllers/        # entrada/saída HTTP
│   │   ├── services/           # regras de negócio e acesso ao Prisma
│   │   ├── validators/         # schemas Zod
│   │   ├── middlewares/        # autenticação e autorização por perfil
│   │   └── server.ts
│   ├── docker-compose.yml      # PostgreSQL
│   └── .env.example
└── frontend/
    └── src/
        ├── pages/              # Login, Mesas, Comanda, Cardapio, Cozinha, Admin
        ├── components/         # Layout (header/rodapé), Modal, MesaCard...
        ├── contexts/           # autenticação e avisos (toast)
        ├── Services/           # chamadas à API
        ├── hooks/ utils/ types/
        └── App.tsx             # rotas
```

## Pré-requisitos

- **Node.js 22 LTS ou superior.** O Vite 8 exige Node `^20.19` ou `>=22.12`. Com o Node 21, o front quebra com o erro `Cannot find native binding`.
- **Docker Desktop**, que precisa estar aberto enquanto o projeto roda.
- **Git**

Confira as versões com:

```bash
node -v
docker --version
```

## Como executar

Você vai precisar de **dois terminais**: um para o backend e outro para o frontend.

### 1. Backend

```bash
cd backend

# Cria o arquivo de variáveis de ambiente
cp .env.example .env          # no PowerShell: copy .env.example .env

# Sobe o PostgreSQL (porta 5433)
docker compose up -d

# Instala as dependências
npm install

# Cria as tabelas e gera o Prisma Client
npx prisma migrate dev

# Popula o banco com dados de exemplo
npx prisma db seed

# Inicia a API em http://localhost:3333
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:5173**.

### Usuários de teste

O seed cria os usuários abaixo, todos com a senha **`123456`**:

| Perfil | E-mail |
|---|---|
| Administrador | `admin@comanda.com` |
| Garçom | `garcom@comanda.com` |
| Cozinha | `cozinha@comanda.com` |

> ⚠️ `npx prisma db seed` **apaga todos os dados** antes de recriá-los. Use-o também para zerar o banco durante os testes.

## Executando no GitHub Codespaces

Os passos são os mesmos de [Como executar](#como-executar), com estes cuidados:

1. **Banco e dados:** dentro do Codespace, em `backend`, rode `docker compose up -d`, `npx prisma migrate dev` e `npx prisma db seed`. O banco do Codespace começa vazio; sem a migração e o seed, o login responde com erro de servidor.
2. **Arquivo `.env`:** ele não vai para o repositório. Crie com `cp .env.example .env`.
3. **Acesse pela porta 5173:** abra a aba **Ports** e o endereço encaminhado da porta 5173. Não é preciso expor a porta 3333, porque o Vite repassa as chamadas `/api` para a API dentro do próprio Codespace.

Se o login ainda falhar, veja o terminal do backend: o erro real aparece lá (por exemplo, `Can't reach database server`).

## Variáveis de ambiente (`backend/.env`)

| Variável | Descrição | Padrão no `.env.example` |
|---|---|---|
| `PORT` | Porta da API | `3333` |
| `DATABASE_URL` | Conexão do Prisma com o PostgreSQL | `postgresql://comanda_user:...@localhost:5433/comanda_db` |
| `POSTGRES_PASSWORD` | Senha do banco usada pelo Docker Compose | — |
| `JWT_SECRET` | Chave de assinatura dos tokens | — |

O front chama a API pelo caminho `/api`, e o Vite repassa essas chamadas para `http://localhost:3333` (veja `frontend/vite.config.ts`). Se a API rodar em outra porta ou máquina, defina `API_PROXY_TARGET` ao iniciar o front, ou `VITE_API_URL` (em `frontend/.env`) para chamar a API direto.

## Scripts úteis

**Backend** (`cd backend`)

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia a API com recarregamento automático |
| `npm run build` / `npm start` | Compila e executa a versão de produção |
| `npm run prisma:migrate` | Cria/aplica migrações após alterar o `schema.prisma` |
| `npm run prisma:studio` | Abre uma interface visual do banco |
| `npx prisma db seed` | Recria os dados de exemplo |
| `npm run imagens:aplicar` | Coloca as fotos de `prisma/imagens-produtos` nos produtos já cadastrados com o mesmo nome (`-- --forcar` substitui fotos existentes) |

**Frontend** (`cd frontend`)

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos e build de produção |
| `npm run lint` | ESLint |

**Banco**

| Comando | Descrição |
|---|---|
| `docker compose up -d` | Sobe o PostgreSQL |
| `docker compose down` | Para o container (os dados são mantidos no volume) |

## API

Todas as rotas, exceto as de `/auth`, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Perfil | Descrição |
|---|---|---|---|
| POST | `/auth/login` | público | Login, retorna token e usuário |
| POST | `/auth/register` | público | Cadastro de usuário |
| GET | `/mesas` | autenticado | Lista mesas com a comanda aberta |
| POST | `/mesas` | ADMIN | Cadastra mesa (reativa se o número já foi excluído) |
| DELETE | `/mesas/:id` | ADMIN | Exclui mesa livre |
| POST | `/mesas/:mesaId/comanda` | autenticado | Abre comanda na mesa |
| GET | `/comandas/:id` | autenticado | Detalhes da comanda com pedidos |
| PATCH | `/comandas/:id/fechar` | autenticado | Encerra a conta e libera a mesa |
| POST | `/comandas/:comandaId/pedidos` | autenticado | Lança um pedido |
| PATCH | `/pedidos/:id/status` | autenticado | Atualiza o status do pedido |
| GET | `/cozinha/pedidos` | COZINHA, ADMIN | Pedidos na fila, em preparo e prontos |
| GET | `/cozinha/estatisticas` | COZINHA, ADMIN | Indicadores do dia: tempo médio de preparo e de fila, pedidos concluídos e mais pedidos |
| GET | `/produtos` | autenticado | Produtos disponíveis (`?todos=true` inclui os indisponíveis) |
| POST | `/produtos` | ADMIN | Cadastra produto |
| PUT | `/produtos/:id` | ADMIN | Edita produto ou disponibilidade |
| DELETE | `/produtos/:id` | ADMIN | Exclui produto |
| GET | `/categorias` | autenticado | Lista categorias |
| POST | `/categorias` | ADMIN | Cadastra categoria |
| DELETE | `/categorias/:id` | ADMIN | Exclui categoria sem produtos |
| GET | `/usuarios` | ADMIN | Lista a equipe |
| POST | `/usuarios` | ADMIN | Cadastra membro da equipe |

Status de pedido: `PENDENTE` → `EM_PREPARACAO` → `PRONTO` → `ENTREGUE` (ou `CANCELADO`, que não entra na conta).

**Exclusões:** mesas, produtos e categorias que já fazem parte do histórico de comandas são apenas desativados (campo `ativa`/`ativo`), para que extratos antigos continuem corretos. Os demais são apagados de fato. Uma mesa ocupada não pode ser excluída, nem uma categoria que ainda tenha produtos.

## Solução de problemas

| Erro | Causa e solução |
|---|---|
| `docker: command not found` / "não é reconhecido" | O Docker foi instalado com o terminal já aberto. Feche e reabra o VS Code ou o terminal. |
| `timeout awaiting response headers` no `docker compose up` | Falha de rede ao baixar a imagem. Rode o comando de novo. |
| `Cannot find native binding` ao rodar o front | Node incompatível. Instale o Node 22+, apague `frontend/node_modules` e rode `npm install`. Quem usa **nvm-windows** deve rodar `nvm use 22` em um terminal **como administrador**. |
| `npm.ps1 não pode ser carregado... execução de scripts foi desabilitada` | Política do PowerShell. Rode `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, ou use `npm.cmd run dev`. |
| `FATAL: A variável de ambiente JWT_SECRET não foi definida` | O arquivo `backend/.env` não existe. Copie o `.env.example`. |
| `Não foi possível conectar ao servidor` na tela de login | A API não está rodando. Execute `npm run dev` em `backend`. |
| `Erro interno no servidor` no login | Quase sempre a API não alcança o banco: o Docker está parado, ou faltou rodar `prisma migrate dev` / `db seed`. Veja o erro no terminal do backend. |
| `Can't reach database server at localhost:5433` | O container do Postgres está parado. Abra o Docker Desktop e rode `docker compose up -d`. |
