# 📦 Projeto Backend – Sistema de Portfólio de Alunos

Aplicação web full-stack desenvolvida em **Node.js + Express**, com persistência em dois bancos de dados (PostgreSQL e MongoDB) e interface renderizada via **Handlebars**. O sistema permite gerenciar usuários (alunos e admins), receitas culinárias, categorias, habilidades e comentários, tudo integrado a um portfólio público.

---

## 🚀 Tecnologias Utilizadas

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js |
| Framework web | Express 5 |
| Template engine | Express-Handlebars |
| Banco relacional | PostgreSQL via Sequelize |
| Banco NoSQL | MongoDB via Mongoose |
| Autenticação | express-session + bcryptjs |
| Upload de arquivos | Multer |
| Outros | method-override, cookie-parser |

---

## 📁 Estrutura do Projeto

```
/
├── app.js                    # Ponto de entrada da aplicação
├── package.json
├── config/
│   ├── db_sequelize.js       # Conexão e modelos do PostgreSQL
│   └── db_mongoose.js        # String de conexão do MongoDB
├── controller/
│   ├── controllerUsuario.js
│   ├── controllerReceita.js
│   ├── controllerCategoria.js
│   ├── controllerHabilidade.js
│   ├── controllerPortfolio.js
│   └── controllerComentario5.js
├── middlewares/
│   └── middlewares.js        # Log, controle de sessão e permissões
├── models/
│   ├── relational/           # Modelos Sequelize (PostgreSQL)
│   │   ├── usuario.js
│   │   ├── receita.js
│   │   ├── categoria.js
│   │   └── habilidade.js
│   └── noSql/                # Modelos Mongoose (MongoDB)
│       └── comentario.js
├── routers/
│   └── route.js              # Todas as rotas da aplicação
├── views/                    # Templates Handlebars
│   ├── layouts/
│   │   ├── main.handlebars
│   │   └── noMenu.handlebars
│   ├── usuario/
│   ├── receita/
│   ├── categoria/
│   ├── habilidade/
│   ├── portfolio/
│   ├── comentario/
│   └── home.handlebars
└── public/                   # Arquivos estáticos
    ├── css/
    ├── js/
    └── imgs/                 # Upload de imagens das receitas
```

---

## ⚙️ Pré-requisitos

Antes de rodar o projeto, você precisa ter instalado:

- [Node.js](https://nodejs.org/) (v18 ou superior)
- [PostgreSQL](https://www.postgresql.org/) (v13 ou superior)
- [MongoDB](https://www.mongodb.com/) (v6 ou superior)
- npm (já vem com o Node)

---

## 🛠️ Instalação e Configuração

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
cd seu-repositorio
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o banco PostgreSQL

Crie um banco de dados chamado `web2_db` no PostgreSQL:

```sql
CREATE DATABASE web2_db;
```

Depois, verifique (e ajuste se necessário) as credenciais em `config/db_sequelize.js`:

```js
const sequelize = new Sequelize('web2_db', 'postgres', '1234', {
    host: 'localhost',
    dialect: 'postgres'
});
```

> 💡 Altere `'postgres'` (usuário) e `'1234'` (senha) conforme o seu ambiente local.

As tabelas são criadas automaticamente pelo Sequelize no primeiro acesso (sync automático via `db.sequelize.sync()`).

### 4. Configure o MongoDB

Certifique-se de que o MongoDB está rodando localmente na porta padrão `27017`. A string de conexão está em `config/db_mongoose.js`:

```js
connection: "mongodb://localhost:27017/web1back"
```

O banco e a coleção são criados automaticamente ao primeiro uso.

### 5. Inicie o servidor

```bash
node app.js
```

Ou, se preferir usar nodemon para reinicialização automática em desenvolvimento:

```bash
npx nodemon app.js
```

O servidor estará disponível em: **http://localhost:8081**

---

## 👤 Tipos de Usuário

O sistema possui dois perfis de acesso:

| Tipo | Valor | Permissões |
|---|---|---|
| Aluno | `1` | Gerenciar suas próprias receitas e habilidades |
| Admin | `2` | Acesso completo: usuários, categorias, habilidades e receitas |

Para criar o primeiro admin, insira diretamente no banco de dados (a senha deve ser gerada com `bcryptjs`):

```sql
INSERT INTO usuarios (nome, login, senha, tipo, "createdAt", "updatedAt")
VALUES ('Admin', 'admin', '$2b$10$HASH_AQUI', 2, NOW(), NOW());
```

Ou adapte o `postCreate` de usuário para criar o primeiro admin via aplicação, passando `tipo: 2`.

---

## 🔐 Rotas Principais

### Públicas (sem necessidade de login)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` ou `/login` | Página de login |
| POST | `/login` | Autenticar usuário |
| GET | `/portfolio` | Portfólio público de receitas |
| GET | `/portfolio/categoria/:id` | Portfólio filtrado por categoria |
| GET | `/relatorio` | Relatório público |
| GET | `/comentarioList` | Listar comentários |
| GET/POST | `/comentarioCreate` | Criar comentário |

### Autenticadas – Aluno

| Método | Rota | Descrição |
|---|---|---|
| GET | `/home` | Tela inicial |
| GET | `/minhasHabilidades` | Habilidades do aluno logado |
| POST | `/adicionarHabilidade` | Adicionar habilidade |
| POST | `/atualizarNivel` | Atualizar nível de uma habilidade |
| GET | `/removerHabilidade/:id` | Remover habilidade |
| GET/POST | `/receitaCreate` | Criar receita (com upload de fotos) |
| GET | `/receitaList` | Listar receitas |
| GET/POST | `/receitaUpdate/:id` | Editar receita |
| GET | `/receitaDelete/:id` | Excluir receita |

### Autenticadas – Somente Admin

| Módulo | Rotas disponíveis |
|---|---|
| Usuários | `/usuarioCreate`, `/usuarioList`, `/usuarioUpdate/:id`, `/usuarioDelete/:id` |
| Categorias | `/categoriaCreate`, `/categoriaList`, `/categoriaUpdate/:id`, `/categoriaDelete/:id` |
| Habilidades | `/habilidadeCreate`, `/habilidadeList`, `/habilidadeUpdate/:id`, `/habilidadeDelete/:id` |

---

## 🗄️ Modelagem de Dados

### PostgreSQL (Sequelize)

- **usuarios** — id, nome, login, senha (hash), tipo (1=aluno, 2=admin)
- **receitas** — id, nome, descricao, linkExterno, photoUrls (JSON)
- **categorias** — id, nome
- **habilidades** — id, nome
- **CategoriaReceita** — tabela N:N entre categorias e receitas
- **ReceitaAluno** — tabela N:N entre receitas e usuários
- **AlunoHabilidade** — tabela N:N entre alunos e habilidades, com campo `nivel` (0–10)

### MongoDB (Mongoose)

- **comentarios** — titulo, texto, autor, receitaId (referência ao id do PostgreSQL)

---

## 📸 Upload de Imagens

As receitas suportam upload de até **5 fotos**. Os arquivos são salvos em `public/imgs/` com nome gerado automaticamente (timestamp + número aleatório).

---

## 🔒 Controle de Sessão

- Sessões gerenciadas via `express-session`, com expiração de **30 minutos**.
- Rotas protegidas redirecionam para `/login` quando não autenticado.
- Rotas de admin redirecionam para `/home` quando acessadas por alunos.
- Todos os acessos são registrados em console via middleware de log.

---

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/minha-feature`
3. Commit suas alterações: `git commit -m 'feat: minha nova feature'`
4. Push para a branch: `git push origin feature/minha-feature`
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença ISC. Veja o arquivo `package.json` para detalhes.