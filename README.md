# API de Pedidos

API em Node.js (Express) para gerenciar pedidos, com persistência em PostgreSQL e estrutura em camadas (controllers, services, repositories).

## Pré-requisitos

- Node.js
- PostgreSQL

## Configuração do banco

1. Crie um banco (ex.: `orders_db`) e configure as variáveis de ambiente. Copie `.env.example` para `.env`:

   ```bash
   cp .env.example .env
   ```

2. Crie as tabelas executando o script SQL:

   ```bash
   psql -h localhost -U postgres -d orders_db -f src/db/init.sql
   ```

   Ou use o script (ajuste a conexão conforme seu ambiente):

   ```bash
   npm run db:init
   ```

## Como rodar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Configure o `.env` (porta e conexão PostgreSQL).

3. Inicie o servidor:

   ```bash
   npm start
   ```

O servidor sobe em `http://localhost:3000` (ou na porta definida em `PORT`).

## Autenticação (JWT)

As rotas de **pedidos** (`/order`, `/order/list`, `/order/:orderId`) exigem token JWT.

1. **Obter token:** `POST /auth/login` com body JSON:
   ```json
   { "username": "admin", "password": "admin123" }
   ```
   Resposta: `{ "token": "<JWT>", "expiresIn": "24h" }`

2. **Usar nas requisições:** inclua o header:
   ```
   Authorization: Bearer <token>
   ```

Credenciais padrão (definidas no `.env`): `AUTH_USER` e `AUTH_PASSWORD`. Em produção, defina `JWT_SECRET` forte e altere as credenciais.

## Documentação Swagger

Com o servidor rodando, a documentação interativa da API fica disponível em:

**http://localhost:3000/api-docs**

Lá você pode ver todos os endpoints, schemas de request/response e testar as chamadas (Try it out).

## Endpoints

| Método | URL | Descrição | Auth |
|--------|-----|-----------|------|
| POST | `/auth/login` | Login (retorna JWT) | Não |
| POST | `/order` | Criar novo pedido | JWT |
| GET | `/order/list` | Listar todos os pedidos | JWT |
| GET | `/order/:orderId` | Obter pedido pelo número | JWT |
| PUT | `/order/:orderId` | Atualizar pedido | JWT |
| DELETE | `/order/:orderId` | Deletar pedido | JWT |

### Exemplo: criar pedido (com JWT)

1. Faça login: `POST /auth/login` com `{"username":"admin","password":"admin123"}` e guarde o `token`.
2. Envie o header `Authorization: Bearer <token>` em todas as requisições a `/order`.

Body (JSON) no formato de entrada:

- `numeroPedido` → persistido como `orderId`
- `valorTotal` → `value`
- `dataCriacao` → `creationDate` (normalizado para ISO)
- `items[]`: `idItem` → `productId`, `quantidadeItem` → `quantity`, `valorItem` → `price`

```bash
curl -X POST http://localhost:3000/order \
  -H "Content-Type: application/json" \
  -d '{
    "numeroPedido": "v10089015vdb-01",
    "valorTotal": 10000,
    "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
    "items": [
      { "idItem": "2434", "quantidadeItem": 1, "valorItem": 1000 }
    ]
  }'
```

Resposta de sucesso (201): JSON no formato mapeado (`orderId`, `value`, `creationDate`, `items` com `productId`, `quantity`, `price`).

## Estrutura do projeto

```
src/
├── config/database.js
├── controllers/orderController.js
├── routes/orderRoutes.js
├── services/orderService.js
├── repositories/orderRepository.js
├── middleware/errorHandler.js
├── middleware/authMiddleware.js  # Verificação JWT
├── config/auth.js                # JWT e credenciais de login
├── docs/swagger.js               # Especificação OpenAPI 3.0 (Swagger)
└── db/init.sql                   # DDL das tabelas Order e Items
```
