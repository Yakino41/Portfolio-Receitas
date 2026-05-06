const db = require('../config/db_sequelize');

module.exports = {
    async getCreate(req, res) {
        try {
            var categorias = await db.Categoria.findAll();
            var alunos = await db.Usuario.findAll({ where: { tipo: 1 } });
            res.render('receita/receitaCreate', {
                categorias: categorias.map(c => c.toJSON()),
                alunos: alunos.map(a => a.toJSON())
            });
        } catch(err) {
            console.log('ERRO getCreate:', err.message);
            res.render('receita/receitaCreate', { categorias: [], alunos: [] });
        }
    },

    async postCreate(req, res) {
        try {
            const receita = await db.Receita.create({
                nome: req.body.nome,
                descricao: req.body.descricao,
                linkExterno: req.body.linkExterno
            });

            var categIds = req.body.categorias || [];
            if (!Array.isArray(categIds)) categIds = [categIds];
            if (categIds.length > 0) {
                const cats = await db.Categoria.findAll({ where: { id: categIds } });
                await receita.addCategoria(cats);
            }

            var alunoIds = req.body.alunos || [];
            if (!Array.isArray(alunoIds)) alunoIds = [alunoIds];
            // sempre garante que o aluno logado e responsavel
            if (!alunoIds.includes(String(req.session.usuarioId))) {
                alunoIds.push(String(req.session.usuarioId));
            }
            const alunos = await db.Usuario.findAll({ where: { id: alunoIds } });
            await receita.addUsuarios(alunos);

            res.redirect('/receitaList');
        } catch(err) {
            console.log('ERRO postCreate:', err.message);
            res.redirect('/receitaList');
        }
    },

    async getList(req, res) {
        try {
            let lista = [];

            if (req.session.tipo == 2) {
                // ADMIN: ve todas as receitas
                const todasReceitas = await db.Receita.findAll({
                    include: [{ model: db.Categoria }, { model: db.Usuario }]
                });
                lista = todasReceitas.map(r => {
                    const obj = r.toJSON();
                    return {
                        id: obj.id,
                        nome: obj.nome,
                        descricao: obj.descricao,
                        linkExterno: obj.linkExterno,
                        categorias: obj.categoria || [],
                        alunos: obj.usuarios || [],
                        ehResponsavel: true
                    };
                });
            } else {
                // ALUNO: ve so suas receitas
                const usuario = await db.Usuario.findByPk(req.session.usuarioId, {
                    include: [{
                        model: db.Receita,
                        include: [{ model: db.Categoria }, { model: db.Usuario }]
                    }]
                });
                if (!usuario) return res.render('receita/receitaList', { receitas: [] });
                const minhasReceitas = usuario.receita || [];
                lista = minhasReceitas.map(r => {
                    const obj = r.toJSON();
                    return {
                        id: obj.id,
                        nome: obj.nome,
                        descricao: obj.descricao,
                        linkExterno: obj.linkExterno,
                        categorias: obj.categoria || [],
                        alunos: obj.usuarios || [],
                        ehResponsavel: true
                    };
                });
            }

            res.render('receita/receitaList', { receitas: lista });
        } catch(err) {
            console.log('ERRO getList:', err.message);
            res.render('receita/receitaList', { receitas: [] });
        }
    },

    async getUpdate(req, res) {
        try {
            const receita = await db.Receita.findByPk(req.params.id, {
                include: [{ model: db.Categoria }, { model: db.Usuario }]
            });
            if (!receita) return res.redirect('/receitaList');

            const obj = receita.toJSON();
            const alns = obj.usuarios || [];
            const ehResponsavel = alns.some(u => u.id == req.session.usuarioId);
            if (!ehResponsavel && req.session.tipo != 2) {
                return res.redirect('/receitaList');
            }

            const categorias = await db.Categoria.findAll();
            const alunos = await db.Usuario.findAll({ where: { tipo: 1 } });
            const cats = obj.categoria || [];
            const categSelecionadas = cats.map(c => c.id);
            const alunosSelecionados = alns.map(u => u.id);

            res.render('receita/receitaUpdate', {
                receita: obj,
                categorias: categorias.map(c => ({
                    ...c.toJSON(),
                    selecionada: categSelecionadas.includes(c.id)
                })),
                alunos: alunos.map(a => ({
                    ...a.toJSON(),
                    selecionado: alunosSelecionados.includes(a.id)
                }))
            });
        } catch(err) {
            console.log('ERRO getUpdate:', err.message);
            res.redirect('/receitaList');
        }
    },

    async postUpdate(req, res) {
        try {
            // PONTO 1: impede receita orfã - garante pelo menos 1 responsavel
            var alunoIds = req.body.alunos || [];
            if (!Array.isArray(alunoIds)) alunoIds = [alunoIds];

            if (alunoIds.length === 0) {
                // busca a receita para mostrar erro
                const receita = await db.Receita.findByPk(req.body.id, {
                    include: [{ model: db.Categoria }, { model: db.Usuario }]
                });
                const obj = receita.toJSON();
                const categorias = await db.Categoria.findAll();
                const alunos = await db.Usuario.findAll({ where: { tipo: 1 } });
                const cats = obj.categoria || [];
                const alns = obj.usuarios || [];
                return res.render('receita/receitaUpdate', {
                    receita: obj,
                    erro: 'A receita deve ter pelo menos um aluno responsável.',
                    categorias: categorias.map(c => ({
                        ...c.toJSON(),
                        selecionada: cats.map(x => x.id).includes(c.id)
                    })),
                    alunos: alunos.map(a => ({
                        ...a.toJSON(),
                        selecionado: alns.map(x => x.id).includes(a.id)
                    }))
                });
            }

            await db.Receita.update({
                nome: req.body.nome,
                descricao: req.body.descricao,
                linkExterno: req.body.linkExterno
            }, { where: { id: req.body.id } });

            const receita = await db.Receita.findByPk(req.body.id);

            var categIds = req.body.categorias || [];
            if (!Array.isArray(categIds)) categIds = [categIds];
            const cats = await db.Categoria.findAll({ where: { id: categIds.length ? categIds : [-1] } });
            await receita.setCategoria(cats);

            const alunos = await db.Usuario.findAll({ where: { id: alunoIds } });
            await receita.setUsuarios(alunos);

            res.redirect('/receitaList');
        } catch(err) {
            console.log('ERRO postUpdate:', err.message);
            res.redirect('/receitaList');
        }
    },

    async getDelete(req, res) {
        try {
            const receita = await db.Receita.findByPk(req.params.id, {
                include: [{ model: db.Usuario }]
            });
            if (!receita) return res.redirect('/receitaList');

            const obj = receita.toJSON();
            const alns = obj.usuarios || [];
            const ehResponsavel = alns.some(u => u.id == req.session.usuarioId);
            if (!ehResponsavel && req.session.tipo != 2) {
                return res.redirect('/receitaList');
            }
            await receita.destroy();
            res.redirect('/receitaList');
        } catch(err) {
            console.log('ERRO getDelete:', err.message);
            res.redirect('/receitaList');
        }
    }
};