# Digital Store API - Projeto Final de Back-end

API RESTful de e-commerce desenvolvida em Node.js, Express e Sequelize seguindo a documentação oficial do projeto back-end da Digital College.

## Integrantes

- `Vicente José Dias Morais`

## Tecnologias utilizadas

- Node.js + Express.js (arquitetura em camadas: Routes, Controllers, Services e Models)
- Sequelize ORM com Migrations e Seeders (SQLite local pronto para uso e suporte a MySQL via `.env`)
- Autenticação JWT (`jsonwebtoken`) e criptografia de senhas com `bcryptjs`
- Documentação interativa OpenAPI 3.0 com Swagger UI (`/api-docs`)
- Testes automatizados de integração com Jest e Supertest
- Segurança HTTP com Helmet, CORS restrito e `express-rate-limit`

## Como executar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie o arquivo `.env` a partir do modelo:
   ```bash
   cp .env.example .env
   ```
   *(No Windows PowerShell: `Copy-Item .env.example .env`)*
3. Crie as tabelas e popule os dados iniciais (migrations + seeders):
   ```bash
   npm run db:setup
   ```
4. Inicie o servidor:
   ```bash
   npm run dev
   ```
5. Acesse a documentação interativa da API em:
   `http://localhost:3000/api-docs`

> **Usuário inicial criado pelo seeder**: `admin@digitalstore.com` / `Digital@2026`

## Como usar com MySQL (opcional)

Por padrão, o projeto usa **SQLite** para rodar imediatamente sem precisar instalar um servidor de banco de dados. Para conectar ao **MySQL**, crie o banco `CREATE DATABASE digital_store;` e ajuste no arquivo `.env`:

```env
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=digital_store
DB_USER=root
DB_PASS=sua_senha
```

Depois execute `npm run db:setup`.

## Scripts disponíveis

- `npm run dev`: inicia o servidor em modo desenvolvimento com Nodemon.
- `npm start`: inicia o servidor em modo produção.
- `npm run migrate`: executa todas as migrations do banco de dados.
- `npm run migrate:undo`: desfaz todas as migrations.
- `npm run seed`: popula o banco com usuário, categorias e produtos iniciais.
- `npm run db:setup`: executa migrations e seeders em sequência.
- `npm test`: executa a suíte de testes automatizados com Jest + Supertest.
- `npm run test:coverage`: gera o relatório de cobertura de testes.

## Endpoints da API (`/v1`)

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `POST` | `/v1/user/token` | Pública | Autentica e retorna token JWT |
| `GET` | `/v1/user/:id` | Pública | Consulta usuário por ID |
| `POST` | `/v1/user` | Pública | Cadastra novo usuário |
| `PUT` | `/v1/user/:id` | Bearer JWT | Atualiza dados do usuário |
| `DELETE` | `/v1/user/:id` | Bearer JWT | Remove usuário |
| `GET` | `/v1/category/search` | Pública | Lista categorias com filtros e paginação |
| `GET` | `/v1/category/slug/:slug` | Pública | Consulta categoria por slug |
| `GET` | `/v1/category/:id` | Pública | Consulta categoria por ID |
| `POST` | `/v1/category` | Bearer JWT | Cria categoria |
| `PUT` | `/v1/category/:id` | Bearer JWT | Atualiza categoria |
| `DELETE` | `/v1/category/:id` | Bearer JWT | Remove categoria |
| `GET` | `/v1/product/search` | Pública | Busca avançada de produtos |
| `GET` | `/v1/product/slug/:slug` | Pública | Consulta produto por slug |
| `GET` | `/v1/product/:id` | Pública | Consulta produto por ID |
| `POST` | `/v1/product` | Bearer JWT | Cadastra produto com imagens, opções e categorias |
| `PUT` | `/v1/product/:id` | Bearer JWT | Atualiza produto e relacionamentos |
| `DELETE` | `/v1/product/:id` | Bearer JWT | Remove produto |

## Estrutura de pastas

```text
src/
├── __tests__/      # Testes de integração (Jest + Supertest)
├── config/         # Configuração de banco de dados e instância do Sequelize
├── controllers/    # Camada HTTP (request/response)
├── docs/           # Especificação Swagger (OpenAPI 3.0)
├── middleware/     # Autenticação JWT, rate limit e tratamento global de erros
├── migrations/     # Versionamento de tabelas e índices no banco
├── models/         # Modelos Sequelize e associações (1:N e N:N)
├── routes/         # Definição das rotas versionadas (/v1)
├── seeders/        # Carga inicial de dados
├── services/       # Regras de negócio e transações
├── utils/          # AppError e validadores/sanitizadores
├── app.js          # Configuração do Express
└── server.js       # Inicialização do servidor
```

## Segurança

Os controles de proteção aplicados na API estão detalhados em [SECURITY.md](./SECURITY.md).
