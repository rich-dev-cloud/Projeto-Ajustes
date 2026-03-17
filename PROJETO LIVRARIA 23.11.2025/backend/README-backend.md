# Backend Livraria Digital (PostgreSQL)

Backend em Node.js + Express + PostgreSQL para integração com o frontend da sua Livraria Digital.

## 1. Pré-requisitos

- Node.js instalado
- PostgreSQL instalado e rodando
- Um banco criado, por exemplo: `livraria_db`

No PostgreSQL (psql ou pgAdmin):

```sql
CREATE DATABASE livraria_db;
```

## 2. Configuração do `.env`

Copie o arquivo `.env.example` para `.env` e ajuste:

```bash
cp .env.example .env
```

Edite o `.env` com seus dados:

```env
PORT=4000
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=sua_senha
PG_DATABASE=livraria_db
JWT_SECRET=uma_chave_bem_secreta
JWT_EXPIRES_IN=1d
```

## 3. Instalar dependências

```bash
npm install
```

## 4. Rodar migrations (criar tabelas e dados iniciais)

Você pode rodar os arquivos SQL manualmente no `livraria_db`:

1. Abra o psql (ou pgAdmin).
2. Execute o conteúdo de:

   - `migrations/001_create_tables.sql`
   - `migrations/002_seed_data.sql`

Exemplo com psql:

```bash
psql -U postgres -d livraria_db -f migrations/001_create_tables.sql
psql -U postgres -d livraria_db -f migrations/002_seed_data.sql
```

## 5. Subir o servidor

```bash
npm run dev
```

Ou:

```bash
npm start
```

O backend sobe por padrão na porta definida em `PORT` (ex.: `4000`).

Health check:

```http
GET http://localhost:4000/api/health
```

Retorno:

```json
{ "status": "ok", "message": "Backend Livraria rodando" }
```

## 6. Principais rotas para integrar com o frontend

### Autenticação

- `POST /api/auth/registrar`
  - Body: `{ "nome": "...", "email": "...", "senha": "..." }`
- `POST /api/auth/login`
  - Body: `{ "email": "...", "senha": "..." }`
  - Retorna: `{ "token": "...", "usuario": { ... } }`
- `GET /api/auth/me` (precisa de `Authorization: Bearer TOKEN`)

### Livros

- `GET /api/livros`
  - Query opcional:
    - `?q=javascript` (busca em título/autor)
    - `?categoriaId=1`
- `GET /api/livros/:id`
- `POST /api/livros` (admin)
- `PUT /api/livros/:id` (admin)
- `DELETE /api/livros/:id` (admin)

### Categorias

- `GET /api/categorias`
- `POST /api/categorias` (admin)
- `PUT /api/categorias/:id` (admin)
- `DELETE /api/categorias/:id` (admin)

### Pedidos

- `POST /api/pedidos` (usuário logado)
  - Body:
    ```json
    {
      "itens": [
        { "livroId": 1, "quantidade": 2 },
        { "livroId": 3, "quantidade": 1 }
      ]
    }
    ```
- `GET /api/pedidos/meus` (usuário logado)
- `GET /api/pedidos` (admin vê todos)
- `GET /api/pedidos/:id` (logado, admin vê detalhes com itens)
- `PATCH /api/pedidos/:id/status` (admin)
  - Body: `{ "status": "pago" }`, por exemplo.

## 7. Testes (TDD)

Os testes do serviço de autenticação seguem o ciclo **Red-Green-Refactor**:

```bash
npm test
```

- **Arquivo de teste:** `src/services/auth.service.test.js`
- **Documentação:** [docs/TDD_AUTH_SERVICE.md](docs/TDD_AUTH_SERVICE.md) — explica o refatoramento, a fase Red (teste falhando), a correção (Green) e as melhorias de segurança e confiabilidade.

## 8. Usuário admin padrão

O arquivo `migrations/002_seed_data.sql` já cria um usuário admin:

- E-mail: `admin@livraria.com`
- Senha: `admin123`

Use esse usuário para acessar as rotas de administrador (cadastro de livros, categorias, atualização de pedidos etc.).

---

Agora é só apontar o frontend para as rotas acima (ex.: `http://localhost:4000/api/livros`) e integrar :)
