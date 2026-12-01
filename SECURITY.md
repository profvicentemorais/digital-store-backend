# Política e Práticas de Segurança (Back-end)

Este documento resume os controles de segurança implementados na **Digital Store API** com base nas recomendações da OWASP API Security.

## Proteções aplicadas

1. **Autenticação e Senhas**:
   - Senhas são armazenadas exclusivamente como hash irreversível utilizando `bcryptjs` (10 rounds de salt) e nunca são retornadas nas respostas da API.
   - Tokens JWT são assinados e verificados com algoritmo fixo (`HS256`) e tempo de expiração configurável (`JWT_EXPIRES_IN`).
2. **Prevenção contra Força Bruta e DoS**:
   - `express-rate-limit` protege globalmente a API (200 requisições por 15 minutos) e aplica limite mais restrito no endpoint de login `POST /v1/user/token` (15 tentativas por 15 minutos).
   - O parser JSON limita o corpo das requisições a `1mb`.
3. **Cabeçalhos HTTP e CORS**:
   - `helmet` configura cabeçalhos de proteção HTTP e remove `X-Powered-By`.
   - `cors` restringe origens, métodos e cabeçalhos permitidos com base em `CORS_ORIGIN`.
4. **Prevenção contra SQL Injection e Mass Assignment**:
   - Todas as consultas utilizam queries parametrizadas via Sequelize ORM.
   - Campos aceitos em `?fields=` passam por allowlist explícita (`ALLOWED_CATEGORY_FIELDS` e `ALLOWED_PRODUCT_FIELDS`).
   - IDs de rota são validados como inteiros positivos e somente campos explícitos são aceitos em operações `create` e `update`.
5. **Integridade Transacional e Tratamento Seguro de Erros**:
   - Criação e atualização de produtos com imagens, opções e categorias executam dentro de transações Sequelize (`sequelize.transaction`).
   - O middleware `errorHandler` impede vazamento de stack traces ou detalhes internos do banco em produção.
6. **Higiene de Segredos e Dependências**:
   - `.gitignore` impede o envio de arquivos `.env` e bancos locais ao GitHub.
   - `.github/dependabot.yml` monitora vulnerabilidades em dependências npm.
