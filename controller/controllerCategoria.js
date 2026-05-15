const db = require('../config/db_sequelize');

module.exports = {
    async getCreate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        res.render('categoria/categoriaCreate');
    },

    async postCreate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        if (!req.body.nome) return res.render('categoria/categoriaCreate', {
            erro: 'O campo nome é obrigatório.',
            valores: req.body
        });
        db.Categoria.create({ nome: req.body.nome })
            .then(() => { res.redirect('/categoriaList'); })
            .catch(err => { console.log(err); });
    },

    async getList(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Categoria.findAll()
            .then(categoria => {
                res.render('categoria/categoriaList',
                    { categoria: categoria.map(c => c.toJSON()) });
            })
            .catch(err => { console.log(err); });
    },

    async getUpdate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Categoria.findByPk(req.params.id)
            .then(categoria => {
                res.render('categoria/categoriaUpdate', { categoria: categoria.dataValues });
            })
            .catch(err => { console.log(err); });
    },

    async postUpdate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        if (!req.body.nome) {
            const categoria = await db.Categoria.findByPk(req.body.id);
            return res.render('categoria/categoriaUpdate', {
                erro: 'O campo nome é obrigatório.',
                categoria: categoria.dataValues,
                valores: req.body
            });
        }
        db.Categoria.update({ nome: req.body.nome }, { where: { id: req.body.id } })
            .then(() => { res.redirect('/categoriaList'); })
            .catch(err => { console.log(err); });
    },

    async getDelete(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Categoria.destroy({ where: { id: req.params.id } })
            .then(() => { res.redirect('/categoriaList'); })
            .catch(err => { console.log(err); });
    }
};