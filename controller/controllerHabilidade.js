const db = require('../config/db_sequelize');

module.exports = {
    // ADMIN: CRUD de habilidades
    async getCreate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        res.render('habilidade/habilidadeCreate');
    },

    async postCreate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        if (!req.body.nome) return res.render('habilidade/habilidadeCreate', {
            erro: 'O campo nome é obrigatório.', valores: req.body
        });
        db.Habilidade.create({ nome: req.body.nome })
            .then(() => { res.redirect('/habilidadeList'); })
            .catch(err => { console.log(err); });
    },

    async getList(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Habilidade.findAll()
            .then(habilidades => {
                res.render('habilidade/habilidadeList',
                    { habilidades: habilidades.map(h => h.toJSON()) });
            }).catch(err => { console.log(err); });
    },

    async getUpdate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Habilidade.findByPk(req.params.id)
            .then(habilidade => {
                res.render('habilidade/habilidadeUpdate', { habilidade: habilidade.dataValues });
            }).catch(err => { console.log(err); });
    },

    async postUpdate(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        if (!req.body.nome) {
            const habilidade = await db.Habilidade.findByPk(req.body.id);
            return res.render('habilidade/habilidadeUpdate', {
                erro: 'O campo nome é obrigatório.',
                habilidade: habilidade.dataValues,
                valores: req.body
            });
        }
        db.Habilidade.update({ nome: req.body.nome }, { where: { id: req.body.id } })
            .then(() => { res.redirect('/habilidadeList'); })
            .catch(err => { console.log(err); });
    },

    async getDelete(req, res) {
        if (!req.session.login || req.session.tipo !== 2) return res.redirect('/');
        db.Habilidade.destroy({ where: { id: req.params.id } })
            .then(() => { res.redirect('/habilidadeList'); })
            .catch(err => { console.log(err); });
    },

    // ALUNO: gerenciar suas proprias habilidades
    async getMinhasHabilidades(req, res) {
        if (!req.session.login) return res.redirect('/');
        const aluno = await db.Usuario.findByPk(req.session.usuarioId, {
            include: [{ association: 'habilidades' }]
        });

        // Filtra as habilidades disponíveis, ou seja, aquelas que o aluno ainda não possui
        const todasHabilidades = await db.Habilidade.findAll();
        const minhasIds = aluno.habilidades.map(h => h.id);
        const disponiveis = todasHabilidades.filter(h => !minhasIds.includes(h.id));

        // Formatação para garantir que o nível seja sempre um número, mesmo que a associação não exista
        const habilidadesFormatadas = aluno.habilidades.map(h => {
            const item = h.toJSON();
            return {
                id: item.id,
                nome: item.nome,
                nivel: item.AlunoHabilidade ? item.AlunoHabilidade.nivel : 0
            };
        });

        res.render('habilidade/minhasHabilidades', {
            habilidades: habilidadesFormatadas,
            disponiveis: disponiveis.map(h => h.toJSON())
        });
    },

    async postAdicionarHabilidade(req, res) {
        if (!req.session.login) return res.redirect('/');
        const aluno = await db.Usuario.findByPk(req.session.usuarioId);
        const habilidade = await db.Habilidade.findByPk(req.body.habilidadeId);
        // Validação para garantir que o nível esteja sempre entre 0 e 10, independentemente do que venha do formulário
        const nivel = Math.min(10, Math.max(0, parseInt(req.body.nivel) || 0));
        // Objeto 'through' permite gravar dados 
        // adicionais na tabela de ligação, como o nível de experiência
        await aluno.addHabilidade(habilidade, { through: { nivel } });
        res.redirect('/minhasHabilidades');
    },

    async postAtualizarNivel(req, res) {
        if (!req.session.login) return res.redirect('/');
        try {
            // Validação para garantir que o nível
            // esteja sempre entre 0 e 10, independentemente do que venha do formulário
            const nivel = Math.min(10, Math.max(0, parseInt(req.body.nivel) || 0));
            await db.AlunoHabilidade.update({ nivel }, {
                where: {
                    usuarioId: req.session.usuarioId,
                    habilidadeId: req.body.habilidadeId
                }
            });
            res.redirect('/minhasHabilidades');
        } catch (err) {
            console.error("Erro ao atualizar nível:", err);
            res.status(500).send("Erro ao atualizar nível.");
        }
    },

    async getRemoverHabilidade(req, res) {
        if (!req.session.login) return res.redirect('/');
        await db.sequelize.query(
            'DELETE FROM "AlunoHabilidade" WHERE "usuarioId" = :alunoId AND "habilidadeId" = :habilidadeId',
            {
                // Proteção contra SQL Injection
                replacements: {
                    alunoId: req.session.usuarioId,
                    habilidadeId: req.params.habilidadeId
                }
            }
        );
        res.redirect('/minhasHabilidades');
    }
};