const rotasPublicas = [
    { url: '/',          method: 'GET'  },
    { url: '/login',     method: 'GET'  },
    { url: '/login',     method: 'POST' },
    { url: '/portfolio', method: 'GET'  },
    { url: '/relatorio', method: 'GET'  },
];

module.exports = {
    logRegister(req, res, next) {
        console.log(req.url + ' ' + req.method + ' ' + new Date());
        next();
    },

    sessionControl(req, res, next) {
        if (req.session.login != undefined) {
            res.locals.login      = req.session.login;
            res.locals.usuarioId  = req.session.usuarioId;
            res.locals.tipo       = req.session.tipo;
            if (req.session.tipo == 2) {
                res.locals.admin = true;
            }
            next();
            return;
        }

        const ehPublica = rotasPublicas.some(
            r => r.url === req.url && r.method === req.method
        );
        if (ehPublica) { next(); return; }

        if (req.url.startsWith('/portfolio/categoria/') && req.method === 'GET') {
            next(); return;
        }

        res.redirect('/');
    }
};