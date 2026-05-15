const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../config/db_sequelize');
const controllerUsuario = require('../controller/controllerUsuario');
const controllerComentario = require('../controller/controllerComentario5');
const controllerCategoria = require('../controller/controllerCategoria');
const controllerReceita = require('../controller/controllerReceita');
const controllerHabilidade = require('../controller/controllerHabilidade');
const controllerPortfolio = require('../controller/controllerPortfolio.js');
const route = express.Router();

module.exports = route;

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/imgs');
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, unique + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// === PUBLICAS (sem login) ===
route.get('/portfolio', controllerPortfolio.getPortfolio);
route.get('/portfolio/categoria/:id', controllerPortfolio.getPortfolioCategoria);
route.get('/relatorio', controllerPortfolio.getRelatorio);

// === AUTENTICACAO ===
route.get('/logout', controllerUsuario.getLogout);
route.get('/', controllerUsuario.getLogin);
route.get('/login', controllerUsuario.getLogin);
route.post('/login', controllerUsuario.postLogin);
route.get('/home', (req, res) => res.render('home'));

// === USUARIOS (admin) ===
route.get('/usuarioCreate', controllerUsuario.getCreate);
route.post('/usuarioCreate', controllerUsuario.postCreate);
route.get('/usuarioList', controllerUsuario.getList);
route.get('/usuarioUpdate/:id', controllerUsuario.getUpdate);
route.patch('/usuarioUpdate', controllerUsuario.postUpdate);
route.get('/usuarioDelete/:id', controllerUsuario.getDelete);

// === CATEGORIAS (admin) ===
route.get('/categoriaCreate', controllerCategoria.getCreate);
route.post('/categoriaCreate', controllerCategoria.postCreate);
route.get('/categoriaList', controllerCategoria.getList);
route.get('/categoriaUpdate/:id', controllerCategoria.getUpdate);
route.post('/categoriaUpdate', controllerCategoria.postUpdate);
route.get('/categoriaDelete/:id', controllerCategoria.getDelete);

// === HABILIDADES (admin: CRUD) ===
route.get('/habilidadeCreate', controllerHabilidade.getCreate);
route.post('/habilidadeCreate', controllerHabilidade.postCreate);
route.get('/habilidadeList', controllerHabilidade.getList);
route.get('/habilidadeUpdate/:id', controllerHabilidade.getUpdate);
route.post('/habilidadeUpdate', controllerHabilidade.postUpdate);
route.get('/habilidadeDelete/:id', controllerHabilidade.getDelete);

// === HABILIDADES DO ALUNO ===
route.get('/minhasHabilidades', controllerHabilidade.getMinhasHabilidades);
route.post('/adicionarHabilidade', controllerHabilidade.postAdicionarHabilidade);
route.post('/atualizarNivel', controllerHabilidade.postAtualizarNivel);
route.get('/removerHabilidade/:habilidadeId', controllerHabilidade.getRemoverHabilidade);

// === RECEITAS ===
route.get('/receitaCreate', controllerReceita.getCreate);
route.post('/receitaCreate', upload.array('fotos', 5), controllerReceita.postCreate);
route.get('/receitaList', controllerReceita.getList);
route.get('/receitaUpdate/:id', controllerReceita.getUpdate);
route.post('/receitaUpdate', upload.array('fotos', 5), controllerReceita.postUpdate);
route.get('/receitaDelete/:id', controllerReceita.getDelete);

// === COMENTARIOS === (Publicos)
route.get('/comentarioCreate', controllerComentario.getCreate);
route.post('/comentarioCreate', controllerComentario.postCreate);
route.get('/comentarioList', controllerComentario.getList);