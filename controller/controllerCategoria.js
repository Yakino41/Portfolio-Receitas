const db = require('../config/db_sequelize');

module.exports = {
    async getCreate(req, res) {
        res.render('categoria/categoriaCreate');
    },
    async postCreate(req, res) {
        db.Categoria.create({ nome: req.body.nome })
            .then(() => { res.redirect('/categoriaList'); })
            .catch(err => { console.log(err); });
    },
    async getList(req, res) {
        db.Categoria.findAll()
            .then(categoria => {
                res.render('categoria/categoriaList',
                    { categoria: categoria.map(c => c.toJSON()) });
            })
            .catch(err => { console.log(err); });
    },
    async getUpdate(req, res) {
        db.Categoria.findByPk(req.params.id)
            .then(categoria => {
                res.render('categoria/categoriaUpdate', { categoria: categoria.dataValues });
            })
            .catch(err => { console.log(err); });
    },
    async postUpdate(req, res) {
        db.Categoria.update(req.body, { where: { id: req.body.id } })
            .then(() => { res.redirect('/categoriaList'); })
            .catch(err => { console.log(err); });
    },
    async getDelete(req, res) {
        db.Categoria.destroy({ where: { id: req.params.id } })
            .then(() => { res.redirect('/categoriaList'); })
            .catch(err => { console.log(err); });
    }
};
