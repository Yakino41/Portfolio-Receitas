const mongoose = require('mongoose');
const db_mongoose = require('../config/db_mongoose');
const Comentario = require('../models/noSql/comentario');

mongoose.connect(db_mongoose.connection)
    .then(() => console.log('MongoDB conectado.'))
    .catch(() => console.log('Erro na conexão com MongoDB.'));


module.exports = {
    async getCreate(req, res) {
        // receitaId vem pela query: /comentarioCreate?receitaId=5
        res.render('comentario/comentarioCreate', {
            receitaId: req.query.receitaId
        });
    },

    async postCreate(req, res) {
        try {
            // Valida campos obrigatórios
            if (!req.body.titulo || !req.body.texto || !req.body.receitaId) {
                return res.render('comentario/comentarioCreate', {
                    erro: 'Todos os campos são obrigatórios.',
                    receitaId: req.body.receitaId
                });
            }

            await Comentario.create({
                titulo: req.body.titulo,
                texto: req.body.texto,
                autor: req.session.usuarioNome || 'Anônimo', // <- fallback
                receitaId: Number(req.body.receitaId)
            });

            res.redirect('/comentarioList?receitaId=' + req.body.receitaId);
        } catch (err) {
            console.log(err);
            res.send('Erro ao salvar comentário.');
        }
    },

    async getList(req, res) {
        try {
            const { receitaId } = req.query;
            const filtro = receitaId ? { receitaId: Number(receitaId) } : {};
            const comentarios = await Comentario.find(filtro).sort({ createdAt: -1 });

            res.render('comentario/comentarioList', {
                comentarios: comentarios.map(c => c.toJSON()),
                receitaId,
                logado: !!req.session.login
            });
        } catch (err) {
            console.log(err);
            res.render('comentario/comentarioList', { comentarios: [], logado: false });
        }
    }
};