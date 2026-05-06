const db = require('../config/db_sequelize');

module.exports = {
    // ADMIN: CRUD de habilidades
    async getCreate(req, res) {
        res.render('habilidade/habilidadeCreate');
    },
    async postCreate(req, res) {
        db.Habilidade.create({ nome: req.body.nome })
            .then(() => { res.redirect('/habilidadeList'); })
            .catch(err => { console.log(err); });
    },
    async getList(req, res) {
        db.Habilidade.findAll()
            .then(habilidades => {
                res.render('habilidade/habilidadeList',
                    { habilidades: habilidades.map(h => h.toJSON()) });
            }).catch(err => { console.log(err); });
    },
    async getUpdate(req, res) {
        db.Habilidade.findByPk(req.params.id)
            .then(habilidade => {
                res.render('habilidade/habilidadeUpdate', { habilidade: habilidade.dataValues });
            }).catch(err => { console.log(err); });
    },
    async postUpdate(req, res) {
        db.Habilidade.update(req.body, { where: { id: req.body.id } })
            .then(() => { res.redirect('/habilidadeList'); })
            .catch(err => { console.log(err); });
    },
    async getDelete(req, res) {
        db.Habilidade.destroy({ where: { id: req.params.id } })
            .then(() => { res.redirect('/habilidadeList'); })
            .catch(err => { console.log(err); });
    },

    // ALUNO: gerenciar suas proprias habilidades
    async getMinhasHabilidades(req, res) {
        const aluno = await db.Usuario.findByPk(req.session.usuarioId, {
            include: [{ association: 'habilidades' }]
        });
        const todasHabilidades = await db.Habilidade.findAll();
        const minhasIds = aluno.habilidades.map(h => h.id);
        const disponiveis = todasHabilidades.filter(h => !minhasIds.includes(h.id));

        res.render('habilidade/minhasHabilidades', {
            habilidades: aluno.habilidades.map(h => ({
                id: h.id,
                nome: h.nome,
                nivel: h.AlunoHabilidade.nivel
            })),
            disponiveis: disponiveis.map(h => h.toJSON())
        });
    },
    async postAdicionarHabilidade(req, res) {
        const aluno = await db.Usuario.findByPk(req.session.usuarioId);
        const habilidade = await db.Habilidade.findByPk(req.body.habilidadeId);
        await aluno.addHabilidade(habilidade, {
            through: { nivel: req.body.nivel }
        });
        res.redirect('/minhasHabilidades');
    },
    async postAtualizarNivel(req, res) {
        await db.sequelize.query(
            'UPDATE "AlunoHabilidade" SET nivel = :nivel WHERE "usuarioId" = :alunoId AND "habilidadeId" = :habilidadeId',
            {
                replacements: {
                    nivel: req.body.nivel,
                    alunoId: req.session.usuarioId,
                    habilidadeId: req.body.habilidadeId
                }
            }
        );
        res.redirect('/minhasHabilidades');
    },
    async getRemoverHabilidade(req, res) {
        await db.sequelize.query(
            'DELETE FROM "AlunoHabilidade" WHERE "usuarioId" = :alunoId AND "habilidadeId" = :habilidadeId',
            {
                replacements: {
                    alunoId: req.session.usuarioId,
                    habilidadeId: req.params.habilidadeId
                }
            }
        );
        res.redirect('/minhasHabilidades');
    }
};