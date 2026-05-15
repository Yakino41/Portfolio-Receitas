// Rotas que qualquer um acessa sem estar logado (req. 1.7, 1.8, 1.9)
const rotasPublicas = [
    { url: '/', method: 'GET' },
    { url: '/login', method: 'GET' },
    { url: '/login', method: 'POST' },
    { url: '/portfolio', method: 'GET' }, // req. 1.9 — acesso público obrigatório
    { url: '/relatorio', method: 'GET' }, // req. 1.9 — acesso público obrigatório
    { url: '/comentarioList', method: 'GET' }, // <- público: ver comentários
    { url: '/comentarioCreate', method: 'GET' },
    { url: '/comentarioCreate', method: 'POST' },
];

// Rotas exclusivas do admin (tipo 2) — req. 1.6
// startsWith cobre tanto /usuarioCreate quanto /usuarioUpdate/5
const rotasAdmin = [
    '/usuarioCreate',
    '/usuarioList',
    '/usuarioUpdate',
    '/usuarioDelete',
    '/categoriaCreate',
    '/categoriaList',
    '/categoriaUpdate',
    '/categoriaDelete',
    '/habilidadeCreate',
    '/habilidadeList',
    '/habilidadeUpdate',
    '/habilidadeDelete',
];

module.exports = {
    logRegister(req, res, next) {
        console.log(req.url + ' ' + req.method + ' ' + new Date());
        next();
    },

    // Injeta dados do usuário em res.locals para os templates Handlebars acessarem
    // Ex: {{usuarioNome}}, {{#if admin}}
    sessionControl(req, res, next) {
        // 1. SE O USUÁRIO ESTÁ LOGADO
        if (req.session.login != undefined) {
            res.locals.login = req.session.login;
            res.locals.usuarioId = req.session.usuarioId;
            res.locals.usuarioNome = req.session.usuarioNome;
            res.locals.tipo = req.session.tipo;

            if (req.session.tipo == 2) {
                res.locals.admin = true;
            }

            // Bloqueia aluno de acessar rotas de admin
            const tentAdmin = rotasAdmin.some(r => req.url.startsWith(r));
            if (tentAdmin && req.session.tipo != 2) {
                return res.redirect('/home');
            }

            return next(); // Usuário logado pode seguir para rotas internas
        }

        // 2. SE O USUÁRIO NÃO ESTÁ LOGADO, SÓ PODE ACESSAR AS PÚBLICAS
        const ehPublica = rotasPublicas.some(
            r => (r.url === '/' ? req.url === r.url : req.url.startsWith(r.url)) && r.method === req.method
        );

        // Tratamento especial para categorias do portfólio (que também são públicas)
        const ehCategoriaPublica = req.url.startsWith('/portfolio/categoria/') && req.method === 'GET';

        if (ehPublica || ehCategoriaPublica) {
            return next();
        }

        // 3. SE NÃO ESTÁ LOGADO E NÃO É PÚBLICA, EXPULSA PARA O LOGIN
        res.redirect('/login');
    }
};