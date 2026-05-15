const db = require('../config/db_sequelize');
const bcrypt = require('bcryptjs');

module.exports = {
    async getLogout(req, res) {
        req.session.destroy();
        res.redirect('/');
    },

    async getLogin(req, res) {
        res.render('usuarioLogin', { layout: 'noMenu' });
    },

    async postLogin(req, res) {
        try {
            const usuario = await db.Usuario.findOne({ where: { login: req.body.login } });

            // Verifica se o usuário existe e se a senha bate
            if (usuario && await bcrypt.compare(req.body.senha, usuario.dataValues.senha)) {

                // Configura a sessão
                req.session.login = usuario.dataValues.login;
                req.session.usuarioId = usuario.dataValues.id;
                req.session.usuarioNome = usuario.dataValues.nome;

                if (usuario.dataValues.tipo == 2) {
                    req.session.tipo = usuario.dataValues.tipo;
                    // Nota: res.locals aqui só dura este request. 
                    // Para o próximo (após o redirect), você precisará de um middleware.
                }

                return res.redirect('/home');
            } else {
                // Se cair aqui, renderiza a página de login com o erro
                return res.render('usuarioLogin', {
                    layout: 'noMenu',
                    erro: 'Login ou senha inválidos.'
                });
            }
        } catch (err) {
            console.error("Erro no processamento do login:", err);
            return res.render('usuarioLogin', {
                layout: 'noMenu',
                erro: 'Ocorreu um erro interno. Tente novamente mais tarde.'
            });
        }
    },


    // ADMIN: criar aluno
    async getCreate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        res.render('usuario/usuarioCreate');
    },

    async postCreate(req, res) {
        if (!req.body.nome || !req.body.login || !req.body.senha) {
            return res.render('usuario/usuarioCreate', {
                erro: 'Todos os campos são obrigatórios.',
                valores: req.body
            });
        }
        const senhaCriptografada = await bcrypt.hash(req.body.senha, 10);
        db.Usuario.create({
            nome: req.body.nome,
            login: req.body.login,
            senha: senhaCriptografada,
            tipo: req.body.tipo || 1
        }).then(() => {
            res.redirect('/usuarioList');
        }).catch(err => { console.log(err); });
    },

    async getList(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        const usuarios = await db.Usuario.findAll({
            include: [{
                association: 'habilidades',
                through: { attributes: ['nivel'] }
            }]
        });
        res.render('usuario/usuarioList', {
            usuarios: usuarios.map(u => u.toJSON())
        });
    },

    async getUpdate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Usuario.findByPk(req.params.id)
            .then(usuario => res.render('usuario/usuarioUpdate', { usuario: usuario.toJSON() }))
            .catch(err => { console.log(err); });
    },

    async postUpdate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        try {
            if (!req.body.nome || !req.body.login) {
                const usuario = await db.Usuario.findByPk(req.body.id);
                return res.render('usuario/usuarioUpdate', {
                    erro: 'Nome e login são obrigatórios.',
                    usuario: usuario.toJSON(),
                    valores: req.body
                });
            }
            const update = {
                nome: req.body.nome,
                login: req.body.login,
                tipo: req.body.tipo
            };
            if (req.body.senha) {
                update.senha = await bcrypt.hash(req.body.senha, 10);
            }
            await db.Usuario.update(update, { where: { id: req.body.id } });
            res.redirect('/usuarioList');
        } catch (err) {
            console.log('ERRO postUpdate usuario:', err.message);
            res.redirect('/usuarioList');
        }
    },

    async getDelete(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Usuario.destroy({ where: { id: req.params.id } })
            .then(() => res.redirect('/usuarioList'))
            .catch(err => { console.log(err); });
    }
};