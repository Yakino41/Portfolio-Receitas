const mongoose = require('mongoose');
const db_mongoose = require('../config/db_mongoose');
const Comentario = require('../models/noSql/comentario');

mongoose.connect(db_mongoose.connection).then(() => {
    console.log('Conectado com o BD ');
}).catch(() => {
    console.log('Erro na conexao com o BD ');
});

module.exports = {
    async getCreate(req, res) {
        res.render('comentario/comentarioCreate');
    },
    async postCreate(req, res) {
        try {
            await Comentario.create({
                titulo: req.body.titulo,
                texto: req.body.texto,
                autor: req.body.autor
            });

            res.redirect('/home');
        } catch (err) {
            console.log(err);
            res.send("Erro ao salvar comentário");
        }
    },
    async getList(req, res) {
        try {
            const comentarios = await Comentario.find();

            res.render('comentario/comentarioList', {
                comentarios: comentarios.map(c => c.toJSON())
            });

        } catch (err) {
            console.log(err);
        }
    }
}