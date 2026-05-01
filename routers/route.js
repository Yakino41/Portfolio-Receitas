const express = require('express');
const db = require('../config/db_sequelize');
const controllerUsuario = require('../controller/controllerUsuario');
const controllerComentario = require('../controller/controllerComentario5');
const controllerCategoria = require('../controller/controllerCategoria');
const controllerReceita = require('../controller/controllerReceita');
const multer = require('multer');
const route = express.Router();

/*db.sequelize.sync({ force: true }).then(() => {
    console.log('{force:true}');
});
*/

//db.Usuario.create({ login: 'admin', senha: '1234', tipo: 1 });

module.exports = route;

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/upload/');
    },
    filename: (req, file, cb) => {
        req.imageName = req.body.nome + '.png'
        cb(null, req.imageName)
    },
});

const upload = multer({ storage: storage }); // <-- FALTAVA ISSO


// Controller Usuario
route.get("/", controllerUsuario.getLogin);
route.get("/login", controllerUsuario.getLogin);
route.post("/login", controllerUsuario.postLogin);
route.get("/usuarioCreate", controllerUsuario.getCreate);
route.post("/usuarioCreate", controllerUsuario.postCreate);
route.get("/usuarioList", controllerUsuario.getList);
route.get("/usuarioUpdate/:id", controllerUsuario.getUpdate);
route.post("/usuarioUpdate", controllerUsuario.postUpdate);
route.get("/usuarioDelete/:id", controllerUsuario.getDelete);

// Controller Receita
route.get("/receitaCreate", controllerReceita.getCreate);
route.post("/receitaCreate", upload.single('imagem'), controllerReceita.postCreate);
route.get("/receitalist", controllerReceita.getList);
route.get("/receitaUpdate/:id", controllerReceita.getUpdate);
route.post("/receitaUpdate", upload.single('imagem'), controllerReceita.postUpdate);
route.get("/receitaDelete/:id", controllerReceita.getDelete);

// Controller Comentario
route.get("/comentarioCreate", controllerComentario.getCreate);
route.post("/comentarioCreate", controllerComentario.postCreate);
route.get("/comentarioList", controllerComentario.getList);