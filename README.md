# Portfólio de Receitas — Sistema de Alunos e Habilidades

Aplicação web full-stack em **Node.js + Express**, com interface renderizada via **Handlebars** e persistência em dois bancos: **PostgreSQL** (dados relacionais, via Sequelize) e **MongoDB** (comentários, via Mongoose). Permite que alunos cadastrem receitas culinárias e habilidades, e expõe um portfólio público com relatório de proficiência por habilidade.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat&logo=express&logoColor=white)
![Handlebars](https://img.shields.io/badge/View-Handlebars-FF6600?style=flat&logo=handlebarsdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13%2B-4169E1?style=flat&logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-6%2B-47A248?style=flat&logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/license-ISC-yellow.svg)

## Sumário

- [Visão Geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Modelo de Dados](#modelo-de-dados)
- [Tecnologias](#tecnologias)
- [Perfis de Usuário e Permissões](#perfis-de-usuário-e-permissões)
- [Como Executar](#como-executar)
- [Rotas](#rotas)
- [Regras de Negócio](#regras-de-negócio)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Segurança](#segurança)
- [Limitações e Próximos Passos](#limitações-e-próximos-passos)
- [Autor](#autor)
- [Licença](#licença)

## Visão Geral

O sistema tem dois perfis: **aluno**, que cadastra suas próprias receitas e gerencia suas habilidades com um nível de proficiência (0–10), e **admin**, que gerencia usuários, categorias e o catálogo de habilidades. Um portfólio público (sem necessidade de login) lista todas as receitas, permite filtrar por categoria e exibe comentários; um relatório público mostra a proporção de alunos que dominam cada habilidade.

A camada relacional (PostgreSQL/Sequelize) guarda usuários, receitas, categorias e habilidades, incluindo três tabelas de junção N:N — uma delas com um atributo próprio (`nivel`). A camada NoSQL (MongoDB/Mongoose) guarda os comentários das receitas, referenciando o `id` numérico da receita no PostgreSQL — as duas bases não têm integridade referencial entre si, apenas uma referência lógica.

## Funcionalidades

**Autenticação e Sessão**
- Login com verificação de senha via `bcryptjs` e sessão expirando em 30 minutos
- Middleware de log de todas as requisições e middleware de controle de acesso por rota/perfil

**Usuários (admin)**
- CRUD completo de alunos e admins, com senha sempre re-hasheada ao ser alterada

**Categorias e Habilidades (admin)**
- CRUD de categorias (usadas para classificar receitas)
- CRUD do catálogo de habilidades disponíveis no sistema

**Habilidades do Aluno**
- Cada aluno adiciona habilidades do catálogo à sua conta com um nível de proficiência (0–10)
- Atualização de nível e remoção da habilidade, restritas às próprias habilidades do aluno logado

**Receitas**
- Criação com upload de até 5 fotos (`multer`), vínculo a múltiplas categorias e a múltiplos alunos responsáveis
- Autor da receita é automaticamente incluído como um dos responsáveis
- Listagem: admin vê todas as receitas, aluno vê apenas as que é responsável
- Edição e exclusão restritas a quem é responsável pela receita (ou a um admin)

**Portfólio Público**
- Listagem pública de todas as receitas, com filtro por categoria
- Relatório público com a proporção de alunos que possuem cada habilidade

**Comentários**
- Criação e listagem públicas, associadas a uma receita pelo `receitaId`, armazenadas no MongoDB

## Arquitetura

```mermaid
flowchart LR
    Browser(["Navegador"])

    subgraph App["Express - app.js"]
        MW["Middlewares<br/>log + sessao"]
        Routes["route.js"]
        Ctrl["Controllers<br/>usuario, receita, categoria,<br/>habilidade, portfolio, comentario"]
        Views["Views<br/>Handlebars"]
    end

    PG[("PostgreSQL<br/>via Sequelize")]
    Mongo[("MongoDB<br/>via Mongoose")]
    Disk[("public/imgs")]

    Browser --> MW --> Routes --> Ctrl
    Ctrl --> PG
    Ctrl --> Mongo
    Ctrl --> Disk
    Ctrl --> Views --> Browser
```

O roteamento fica centralizado em `routers/route.js`, que também configura o `multer` para upload das fotos. Cada recurso tem seu próprio controller; os controllers relacionais usam a instância `db` exportada por `config/db_sequelize.js` (que já inclui as associações Sequelize), enquanto o controller de comentários abre sua própria conexão Mongoose a partir de `config/db_mongoose.js`.

## Modelo de Dados

```mermaid
erDiagram
    USUARIO ||--o{ RECEITA_ALUNO : "e_responsavel_por"
    RECEITA ||--o{ RECEITA_ALUNO : "tem_responsaveis"
    RECEITA ||--o{ CATEGORIA_RECEITA : "classificada_em"
    CATEGORIA ||--o{ CATEGORIA_RECEITA : "agrupa"
    USUARIO ||--o{ ALUNO_HABILIDADE : "possui"
    HABILIDADE ||--o{ ALUNO_HABILIDADE : "e_possuida_por"
    RECEITA ||--o{ COMENTARIO : "recebe (por receitaId, sem FK real)"

    USUARIO {
        int id PK
        string nome
        string login
        string senha "hash bcrypt"
        int tipo "1=aluno, 2=admin"
    }
    RECEITA {
        int id PK
        string nome
        string descricao
        string linkExterno
        json photoUrls
    }
    CATEGORIA {
        int id PK
        string nome
    }
    HABILIDADE {
        int id PK
        string nome
    }
    ALUNO_HABILIDADE {
        int usuarioId FK
        int habilidadeId FK
        int nivel "0 a 10"
    }
    COMENTARIO {
        string titulo
        string texto
        string autor
        int receitaId "referencia logica ao id da receita (Postgres)"
    }
```

`CategoriaReceita` e `ReceitaAluno` são tabelas de junção simples (geradas automaticamente pelo Sequelize via `belongsToMany`); `AlunoHabilidade` é um modelo explícito porque carrega o atributo extra `nivel`. `Comentario` vive inteiramente no MongoDB e se relaciona com `Receita` apenas por convenção de aplicação (campo `receitaId`), sem chave estrangeira de fato — uma receita apagada no PostgreSQL não apaga automaticamente seus comentários no MongoDB.

## Tecnologias

| Tecnologia | Versão | Função |
|---|---|---|
| Node.js | — | Ambiente de execução |
| Express | ^5.2 | Framework web e roteamento |
| express-handlebars | ^8.0 | Template engine, com layouts `main` e `noMenu` |
| Sequelize | ^6.37 | ORM para PostgreSQL |
| pg | ^8.20 | Driver PostgreSQL |
| Mongoose | ^9.5 | ODM para MongoDB |
| bcryptjs | ^3.0 | Hash de senhas |
| express-session | ^1.19 | Sessão do usuário (cookie, 30 min) |
| multer | ^2.1 | Upload de fotos das receitas |
| method-override | ^3.0 | Suporte a `PATCH` a partir de formulários HTML |
| cookie-parser | ^1.4 | Parsing de cookies |

## Perfis de Usuário e Permissões

| Ação | Aluno (`tipo 1`) | Admin (`tipo 2`) | Visitante (sem login) |
|---|---|---|---|
| Ver portfólio e relatório público | ✅ | ✅ | ✅ |
| Ver e criar comentários | ✅ | ✅ | ✅ |
| Login / Logout | ✅ | ✅ | — |
| Gerenciar suas próprias habilidades | ✅ | ❌ (não é aluno) | ❌ |
| Criar/editar/excluir suas próprias receitas | ✅ | — | ❌ |
| Ver/editar/excluir qualquer receita | ❌ | ✅ | ❌ |
| CRUD de usuários | ❌ | ✅ | ❌ |
| CRUD de categorias | ❌ | ✅ | ❌ |
| CRUD do catálogo de habilidades | ❌ | ✅ | ❌ |

O controle é feito em duas camadas: o middleware `sessionControl` bloqueia, por prefixo de rota, o acesso de alunos às rotas administrativas antes mesmo de chegar ao controller; dentro dos controllers de receita, uma segunda checagem (`ehResponsavel`) garante que um aluno só edite ou exclua receitas das quais é responsável.

## Como Executar

### Pré-requisitos

- Node.js 18+
- PostgreSQL 13+
- MongoDB 6+ rodando localmente na porta padrão (`27017`)

### 1. Instalar dependências

```bash
git clone https://github.com/Yakino41/Portfolio-Receitas.git
cd Portfolio-Receitas
npm install
```

### 2. Banco PostgreSQL

Crie o banco:

```sql
CREATE DATABASE web2_db;
```

As credenciais estão hardcoded em `config/db_sequelize.js` — ajuste usuário e senha conforme seu ambiente:

```js
const sequelize = new Sequelize('web2_db', 'postgres', '1234', {
    host: 'localhost',
    dialect: 'postgres'
});
```

O projeto **não chama `sequelize.sync()`** em nenhum ponto do código — as tabelas não são criadas automaticamente ao subir o servidor. Antes do primeiro uso, rode um script único para sincronizar os modelos:

```js
// sync.js (crie esse arquivo na raiz e rode "node sync.js" uma vez)
const db = require('./config/db_sequelize');
db.sequelize.sync({ alter: true }).then(() => {
    console.log('Tabelas sincronizadas.');
    process.exit();
});
```

### 3. MongoDB

A string de conexão está em `config/db_mongoose.js` (`mongodb://localhost:27017/web1back`) — o banco e a coleção de comentários são criados automaticamente no primeiro comentário salvo.

### 4. Criar o primeiro admin

Não há tela de cadastro pública nem seed automático. Após sincronizar as tabelas, insira um admin diretamente no banco (com a senha já em hash bcrypt) ou crie um script temporário usando `bcryptjs` para gerar o hash antes do `INSERT`.

### 5. Iniciar o servidor

```bash
node app.js
# ou, em desenvolvimento:
npx nodemon app.js
```

Acesse em **http://localhost:8081**.

## Rotas

<details>
<summary><strong>Referência rápida</strong></summary>

**Públicas**

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` , `/login` | Página de login |
| POST | `/login` | Autenticação |
| GET | `/portfolio` | Portfólio público de receitas |
| GET | `/portfolio/categoria/:id` | Portfólio filtrado por categoria |
| GET | `/relatorio` | Relatório público de proficiência em habilidades |
| GET | `/comentarioList` | Lista comentários (filtrável por `?receitaId=`) |
| GET/POST | `/comentarioCreate` | Cria comentário |

**Autenticadas — qualquer usuário logado**

| Método | Rota | Descrição |
|---|---|---|
| GET | `/home` | Tela inicial |
| GET | `/logout` | Encerra sessão |
| GET | `/minhasHabilidades` | Habilidades do aluno logado |
| POST | `/adicionarHabilidade` | Adiciona habilidade à conta |
| POST | `/atualizarNivel` | Atualiza nível de uma habilidade |
| GET | `/removerHabilidade/:habilidadeId` | Remove habilidade da conta |
| GET/POST | `/receitaCreate` | Cria receita (upload de até 5 fotos) |
| GET | `/receitaList` | Lista receitas (todas para admin, próprias para aluno) |
| GET/POST | `/receitaUpdate/:id` | Edita receita (exige ser responsável ou admin) |
| GET | `/receitaDelete/:id` | Exclui receita (exige ser responsável ou admin) |

**Somente Admin**

| Módulo | Rotas |
|---|---|
| Usuários | `/usuarioCreate`, `/usuarioList`, `/usuarioUpdate/:id`, `/usuarioDelete/:id` |
| Categorias | `/categoriaCreate`, `/categoriaList`, `/categoriaUpdate/:id`, `/categoriaDelete/:id` |
| Habilidades | `/habilidadeCreate`, `/habilidadeList`, `/habilidadeUpdate/:id`, `/habilidadeDelete/:id` |

</details>

## Regras de Negócio

- Um aluno só edita ou exclui receitas nas quais consta como responsável; o criador é sempre incluído automaticamente na lista de responsáveis, mesmo que não se autoindique no formulário
- Uma receita pode ter várias categorias e vários alunos responsáveis simultaneamente (N:N nos dois casos)
- O nível de habilidade de um aluno é sempre normalizado para o intervalo 0–10, mesmo que o formulário envie um valor fora da faixa
- Um aluno só pode adicionar ao próprio perfil habilidades que ainda não possui — a tela de "minhas habilidades" já filtra as disponíveis
- Alunos não conseguem acessar rotas administrativas mesmo alterando a URL manualmente — o middleware de sessão intercepta pelo prefixo da rota
- A senha nunca é sobrescrita na edição de usuário se o campo for deixado em branco; só é re-hasheada quando uma nova senha é informada
- Toda ação de admin em rotas de usuário exige que a própria sessão seja de um usuário com `tipo == 2`

## Estrutura de Pastas

```
Portfolio-Receitas/
├── app.js                     # Ponto de entrada (Express, sessão, Handlebars)
├── config/
│   ├── db_sequelize.js        # Conexão + modelos + associações Sequelize
│   └── db_mongoose.js         # String de conexão do MongoDB
├── controller/
│   ├── controllerUsuario.js
│   ├── controllerReceita.js
│   ├── controllerCategoria.js
│   ├── controllerHabilidade.js
│   ├── controllerPortfolio.js
│   └── controllerComentario5.js
├── middlewares/
│   └── middlewares.js         # Log de requisições e controle de acesso por sessão
├── models/
│   ├── relational/             # Modelos Sequelize (PostgreSQL)
│   │   ├── usuario.js
│   │   ├── receita.js
│   │   ├── categoria.js
│   │   └── habilidade.js
│   └── noSql/
│       └── comentario.js       # Modelo Mongoose (MongoDB)
├── routers/
│   └── route.js                # Todas as rotas + configuração do multer
├── views/                      # Templates Handlebars, organizados por recurso
│   ├── layouts/ (main, noMenu)
│   ├── usuario/ · receita/ · categoria/ · habilidade/ · portfolio/ · comentario/
│   └── usuarioLogin.handlebars · home.handlebars
└── public/
    ├── css/ · js/
    └── imgs/                    # Fotos enviadas nas receitas
```

## Segurança

- As credenciais do PostgreSQL e o segredo da sessão (`'textosecreto'`) estão hardcoded no código-fonte, sem uso de variáveis de ambiente
- Senhas de usuário são armazenadas com hash `bcrypt` — ponto positivo em relação a um simples texto plano
- Não há proteção CSRF nos formulários
- A query de remoção de habilidade (`getRemoverHabilidade`) usa SQL bruto via `sequelize.query`, mas com `replacements` parametrizados, evitando injeção de SQL

## Limitações e Próximos Passos

- Ausência de `sequelize.sync()` ou de migrations — as tabelas precisam ser criadas manualmente antes do primeiro uso
- Sem seed automático de dados (categorias, habilidades ou um admin inicial)
- Sem testes automatizados e sem pipeline de CI/CD
- Comentários (MongoDB) não têm integridade referencial com receitas (PostgreSQL) — apagar uma receita não remove seus comentários
- Próximos passos possíveis: adicionar migrations do Sequelize, externalizar configuração sensível via `.env`, criar rota de seed/admin inicial, adicionar testes automatizados (Jest/Supertest)

## Autor

**Arthur Stellato**

## Licença

Distribuído sob a licença ISC.
