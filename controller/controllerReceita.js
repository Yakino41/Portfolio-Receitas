const db = require('../config/db_sequelize');

module.exports = {
    async getCreate(req, res) {
        if (!req.session.login) return res.redirect('/');
        try {
            var categorias = await db.Categoria.findAll();
            var alunos = await db.Usuario.findAll({ where: { tipo: 1 } });
            res.render('receita/receitaCreate', {
                categorias: categorias.map(c => c.toJSON()),
                alunos: alunos.map(a => a.toJSON())
            });
        } catch (err) {
            console.log('ERRO getCreate:', err.message);
            res.render('receita/receitaCreate', { categorias: [], alunos: [] });
        }
    },

    async postCreate(req, res) {
        if (!req.session.login) return res.redirect('/');
        try {
            if (!req.body.nome || !req.body.descricao || !req.body.linkExterno || !req.files) {
                const categorias = await db.Categoria.findAll();
                const alunos = await db.Usuario.findAll({ where: { tipo: 1 } });
                return res.render('receita/receitaCreate', {
                    erro: 'Todos os campos são obrigatórios.',
                    categorias: categorias.map(c => c.toJSON()),
                    alunos: alunos.map(a => a.toJSON()),
                    valores: req.body
                });
            }

            // Normalização de inputs: Tratamos IDs para garantir que sejam sempre Arrays, 
            // evitando erros de tipagem caso o formulário envie apenas um item (String).
            var categIds = req.body.categorias || [];
            if (!Array.isArray(categIds)) categIds = [categIds];

            const receita = await db.Receita.create({
                nome: req.body.nome,
                descricao: req.body.descricao,
                linkExterno: req.body.linkExterno,
                photoUrls: (req.files || []).map(f => '/imgs/' + f.filename)
            });

            if (categIds.length > 0) {
                const cats = await db.Categoria.findAll({ where: { id: categIds } });
                await receita.addCategoria(cats);
            }

            // Normalização de inputs: Tratamos IDs para garantir que sejam sempre Arrays, 
            // evitando erros de tipagem caso o formulário envie apenas um item (String).
            var alunoIds = req.body.alunos || [];

            // Força a inclusão do criador da receita na lista de alunos 
            // responsáveis, garantindo que ele não perca acesso ao que acabou de criar.
            if (!Array.isArray(alunoIds)) alunoIds = [alunoIds];
            if (!alunoIds.includes(String(req.session.usuarioId))) {
                alunoIds.push(String(req.session.usuarioId));
            }
            const alunos = await db.Usuario.findAll({ where: { id: alunoIds } });
            await receita.addUsuarios(alunos);

            res.redirect('/receitaList');
        } catch (err) {
            console.log('ERRO postCreate:', err.message);
            return res.render('/receitaCreate', {
                erro: 'Ocorreu um erro ao criar a receita.',
            });
        }
    },

    async getList(req, res) {
        if (!req.session.login) return res.redirect('/');

        try {
            const { tipo, usuarioId } = req.session;
            let receitas;

            const queryOptions = {
                include: [{ model: db.Categoria }, { model: db.Usuario }]
            };

            if (tipo == 2) {
                receitas = await db.Receita.findAll(queryOptions);
            } else {
                // 1. Descobre quais receitas pertencem ao aluno
                const minhasReceitas = await db.Receita.findAll({
                    include: [{ model: db.Usuario, where: { id: usuarioId }, required: true }],
                    attributes: ['id']
                });
                const ids = minhasReceitas.map(r => r.id);

                // 2. Carrega essas receitas com TODOS os responsáveis (sem filtro no include)
                receitas = await db.Receita.findAll({
                    ...queryOptions,
                    where: { id: ids }
                });
            }

            const lista = receitas.map(r => {
                const obj = r.get({ plain: true });
                return {
                    ...obj,
                    categorias: obj.categoria || [],
                    alunos: obj.usuarios || [],
                    ehResponsavel: true
                };
            });

            res.render('receita/receitaList', { receitas: lista });

        } catch (err) {
            console.error('ERRO getList:', err);
            res.render('receita/receitaList', { receitas: [], erro: "Erro ao carregar lista" });
        }
    },

    async getUpdate(req, res) {
        if (!req.session.login) return res.redirect('/');
        try {
            const receita = await db.Receita.findByPk(req.params.id, {
                include: [{ model: db.Categoria }, { model: db.Usuario }]
            });
            if (!receita) return res.redirect('/receitaList');

            const obj = receita.toJSON();
            const alns = obj.usuarios || [];
            // Verificação de Propriedade
            // Impede que um aluno edite uma receita que não é sua via manipulação de ID na URL.
            // O acesso só é liberado se ele for um dos responsáveis OU se for Administrador.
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
        } catch (err) {
            console.log('ERRO getUpdate:', err.message);
            res.redirect('/receitaList');
        }
    },

    async postUpdate(req, res) {
        if (!req.session.login) return res.redirect('/');
        try {
            var alunoIds = req.body.alunos || [];
            if (!Array.isArray(alunoIds)) alunoIds = [alunoIds];

            var categIds = req.body.categorias || [];
            if (!Array.isArray(categIds)) categIds = [categIds];

            if (!req.body.nome || !req.body.descricao || !req.body.linkExterno || alunoIds.length === 0) {
                const receita = await db.Receita.findByPk(req.body.id, {
                    include: [{ model: db.Categoria }, { model: db.Usuario }]
                });
                const obj = receita.toJSON();
                const categorias = await db.Categoria.findAll();
                const alunos = await db.Usuario.findAll({ where: { tipo: 1 } });

                let erro = '';
                if (!req.body.nome || !req.body.descricao || !req.body.linkExterno) erro = 'Todos os campos são obrigatórios.';
                else erro = 'Selecione pelo menos um aluno responsável.';

                return res.render('receita/receitaUpdate', {
                    receita: obj,
                    erro,
                    valores: req.body,
                    categorias: categorias.map(c => ({
                        ...c.toJSON(),
                        selecionada: obj.categoria.map(x => x.id).includes(c.id)
                    })),
                    alunos: alunos.map(a => ({
                        ...a.toJSON(),
                        selecionado: obj.usuarios.map(x => x.id).includes(a.id)
                    }))
                });
            }

            await db.Receita.update({
                nome: req.body.nome,
                descricao: req.body.descricao,
                linkExterno: req.body.linkExterno,
                photoUrls: req.files?.length > 0
                    ? req.files.map(f => '/imgs/' + f.filename)
                    : undefined
            }, { where: { id: req.body.id } });

            const receita = await db.Receita.findByPk(req.body.id);

            if (categIds.length > 0) {
                await receita.setCategoria(await db.Categoria.findAll({ where: { id: categIds } }));
            } else {
                await receita.setCategoria([]);
            }

            await receita.setUsuarios(await db.Usuario.findAll({ where: { id: alunoIds } }));

            res.redirect('/receitaList');
        } catch (err) {
            console.log('ERRO postUpdate:', err.message);
            res.redirect('/receitaList');
        }
    },

    async getDelete(req, res) {
        if (!req.session.login) return res.redirect('/');
        try {
            const receita = await db.Receita.findByPk(req.params.id, {
                include: [{ model: db.Usuario }]
            });
            if (!receita) return res.redirect('/receitaList');

            const obj = receita.toJSON();
            const alns = obj.usuarios || [];
            // Verifica se o aluno logado é responsável antes de deixar editar/excluir
            const ehResponsavel = alns.some(u => u.id == req.session.usuarioId);
            if (!ehResponsavel && req.session.tipo != 2) {
                return res.redirect('/receitaList');
            }
            await receita.destroy();
            res.redirect('/receitaList');
        } catch (err) {
            console.log('ERRO getDelete:', err.message);
            res.redirect('/receitaList');
        }
    }
};