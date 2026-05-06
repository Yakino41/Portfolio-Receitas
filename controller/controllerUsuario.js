const db = require('../config/db_sequelize');

module.exports = {
    async getLogout(req, res) {
        req.session.destroy();
        res.redirect('/');
    },

    async postLogin(req, res) {
        db.Usuario.findOne({ where: { login: req.body.login, senha: req.body.senha } })
            .then(usuario => {
                if (usuario != null) {
                    req.session.login = usuario.dataValues.login;
                    req.session.usuarioId = usuario.dataValues.id;
                    res.locals.login = usuario.dataValues.login;
                    if (usuario.dataValues.tipo == 2) {
                        req.session.tipo = usuario.dataValues.tipo;
                        res.locals.admin = true;
                    }
                    res.render('home');
                } else {
                    res.redirect('/');
                }
            }).catch(err => { console.log(err); });
    },

    async getLogin(req, res) {
        res.render('usuarioLogin', { layout: 'noMenu.handlebars' });
    },

    // ADMIN: criar aluno
    async getCreate(req, res) {
        res.render('usuario/usuarioCreate');
    },
    async postCreate(req, res) {
        db.Usuario.create({
            nome: req.body.nome,
            login: req.body.login,
            senha: req.body.senha,
            tipo: req.body.tipo || 1
        }).then(() => {
            res.redirect('/usuarioList');
        }).catch(err => { console.log(err); });
    },

    async getList(req, res) {
        db.Usuario.findAll().then(usuarios => {
            res.render('usuario/usuarioList',
                { usuarios: usuarios.map(u => u.toJSON()) });
        }).catch(err => { console.log(err); });
    },

    async getUpdate(req, res) {
        db.Usuario.findByPk(req.params.id)
            .then(usuario => res.render('usuario/usuarioUpdate', { usuario: usuario.toJSON() }))
            .catch(err => { console.log(err); });
    },

    async postUpdate(req, res) {
        db.Usuario.update({
            nome: req.body.nome,
            login: req.body.login,
            senha: req.body.senha,
            tipo: req.body.tipo
        }, { where: { id: req.body.id } })
            .then(() => res.redirect('/usuarioList'))
            .catch(err => { console.log(err); });
    },

    async getDelete(req, res) {
        db.Usuario.destroy({ where: { id: req.params.id } })
            .then(() => res.redirect('/usuarioList'))
            .catch(err => { console.log(err); });
    }
};
