//begin { lstlisting }
const db = require('../config/db_sequelize');
const path = require('path');

module.exports = {

    async getLogout(req, res) {
        req.session.destroy();
        res.redirect('/');
    },
    async postLogin(req, res) {
        db.Usuario.findAll({
            where: {
                login: req.body.login,
                senha: req.body.senha
            }
        }).then(usuarios => {
            if (usuarios.length > 0) {
                req.session.login = req.body.login;
                res.render('home');
            } else {
                res.render('usuarioLogin', {
                    layout: 'noMenu.handlebars',
                    erro: 'Login ou senha inválidos'
                });
            }
        }).catch((err) => {
            console.log(err);
            res.render('usuarioLogin', {
                layout: 'noMenu.handlebars',
                erro: 'Erro ao fazer login'
            });
        });
    },


    async getLogin(req, res) {
        res.render('usuarioLogin', { layout: 'noMenu.handlebars' });
    },
    async getCreate(req, res) {
        res.render('usuario/usuarioCreate');
    },
    async postCreate(req, res) {
        db.Usuario.create({
            login: req.body.login,
            senha: req.body.senha,
            tipo: req.body.tipo
        }).then(() => {
            res.redirect('/home');
        }).catch((err) => {
            console.log(err);
        });
    },
    async getList(req, res) {
        db.Usuario.findAll().then(usuarios => {
            res.render('usuario/usuarioList',
                { usuarios: usuarios.map(user => user.toJSON()) });
        }).catch((err) => {
            console.log(err);
        });
    },

    async getUpdate(req, res) {
        await db.Usuario.findByPk(req.params.id)
            .then(usuario => res.render('usuario/usuarioUpdate', { usuario: usuario }))
            .catch(err => {
                console.log(err);
            });
    },

    async postUpdate(req, res) {
        await db.Usuario.update(req.body, { where: { id: req.body.id } })
            .then(() => res.render('home'))
            .catch(err => { console.log(err); });
    },

    async getDelete(req, res) {
        await db.Usuario.destroy({ where: { id: req.params.id } })
            .then(() => res.render('home'))
            .catch(err => { console.log(err); });
    }
}