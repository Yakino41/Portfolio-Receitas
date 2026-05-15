const db = require('../config/db_sequelize');

module.exports = {
    async getPortfolio(req, res) {
        try {
            const receitas = await db.Receita.findAll({
                include: [{ model: db.Categoria }, { model: db.Usuario }]
            });
            const categorias = await db.Categoria.findAll();

            const lista = receitas.map(r => {
                const obj = r.toJSON();
                return {
                    id: obj.id,
                    nome: obj.nome,
                    descricao: obj.descricao,
                    linkExterno: obj.linkExterno,
                    photoUrls: obj.photoUrls || [],
                    categorias: obj.categoria || [],
                    alunos: obj.usuarios || []
                };
            });

            // Acessível sem login  req. 1.7
            res.render('portfolio/portfolio', {
                layout: false,
                receitas: lista,
                categorias: categorias.map(c => c.toJSON()),
                logado: !!req.session.login
            });
        } catch (err) {
            console.log('ERRO getPortfolio:', err.message);
            res.render('portfolio/portfolio', { layout: false, receitas: [], categorias: [], logado: false });
        }
    },

    async getPortfolioCategoria(req, res) {
        try {
            // Busca a categoria selecionada e inclui as receitas associadas, bem como suas categorias e alunos
            const categoria = await db.Categoria.findByPk(req.params.id, {
                include: [{
                    model: db.Receita,
                    include: [{ model: db.Categoria }, { model: db.Usuario }]
                }]
            });
            const categorias = await db.Categoria.findAll();

            // Formatação das receitas para garantir que os campos estejam sempre presentes, mesmo que vazios
            const receitas = categoria ? categoria.receita.map(r => {
                const obj = r.toJSON();
                return {
                    id: obj.id,
                    nome: obj.nome,
                    descricao: obj.descricao,
                    linkExterno: obj.linkExterno,
                    photoUrls: obj.photoUrls || [],
                    categorias: obj.categoria || [],
                    alunos: obj.usuarios || []
                };
            }) : [];

            res.render('portfolio/portfolio', {
                layout: false,
                receitas,
                categorias: categorias.map(c => c.toJSON()),
                categoriaFiltro: categoria ? categoria.nome : '',
                logado: !!req.session.login
            });
        } catch (err) {
            console.log('ERRO getPortfolioCategoria:', err.message);
            res.render('portfolio/portfolio', { layout: false, receitas: [], categorias: [], logado: false });
        }
    },

    async getRelatorio(req, res) {
        try {
            const totalAlunos = await db.Usuario.count({ where: { tipo: 1 } });
            // required: false = LEFT JOIN — mostra habilidades mesmo sem alunos
            const habilidades = await db.Habilidade.findAll({
                include: [{
                    association: 'alunos',
                    where: { tipo: 1 },
                    required: false
                }]
            });

            // Proporção de alunos que dominam cada habilidade — req. 1.9
            const dados = habilidades.map(h => {
                const qtd = h.alunos ? h.alunos.length : 0;
                const proporcao = totalAlunos > 0
                    ? ((qtd / totalAlunos) * 100).toFixed(1)
                    : '0.0';
                return { nome: h.nome, qtd, proporcao };
            });

            res.render('portfolio/relatorio', {
                layout: false,
                dados,
                totalAlunos,
                logado: !!req.session.login
            });
        } catch (err) {
            console.log('ERRO getRelatorio:', err.message);
            res.render('portfolio/relatorio', { layout: false, dados: [], totalAlunos: 0, logado: false });
        }
    }
};