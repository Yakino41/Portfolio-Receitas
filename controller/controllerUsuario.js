//begin { lstlisting }
const db = require('../config/db_sequelize');
const path = require('path');

module.exports = {
    async getLogout(req, res) {
        req.session.destroy();
        res.redirect('/');
    },

    async postLogin(req, res) {
        try {
            const { login, senha } = req.body;

            const usuarios = await db.Usuario.findAll({
                where: {
                    login: login,
                    senha: senha
                }
            });
            if (usuarios.length > 0) {
                const user = { login };

                // Optional cookie
                 res.cookie("userData", user, {
                     maxAge: 30 * 60 * 1000,
                     httpOnly: true
                 });

                req.session.login = login;
                res.locals.login = login;
                if (usuarios[0].dataValues.tipo == 2) {
                    req.session.tipo = usuarios[0].dataValues.tipo;
                    res.locals.admin = true;
                }
                return res.render('home');
            } else {
                return res.redirect('/');
            }
        } catch (err) {
            console.error(err);
            return res.status(500).send("Erro no servidor");
        }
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