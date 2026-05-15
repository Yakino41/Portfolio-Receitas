const express = require('express');
const routes = require('./routers/route');
const handlebars = require('express-handlebars');
const session = require('express-session');
const middlewares = require('./middlewares/middlewares');
const methodOverride = require('method-override');
var cookieParser = require('cookie-parser');
const path = require('path');

const app = express();

// Configura pasta de arquivos estáticos (CSS, JS, imagens)
app.use(express.static(path.join(__dirname, 'public')));

// Configuração de sessão
app.use(session({
    secret: 'textosecreto',
    cookie: { maxAge: 30 * 60 * 1000 }
}));

// Configuração do Handlebars
app.use(cookieParser());
app.use(methodOverride('_method'));

// Configuração do Handlebars com helpers personalizados
app.engine('handlebars', handlebars.engine({
    defaultLayout: 'main',
    helpers: {
        eq: (a, b) => a == b,
        gt: (a, b) => a > b
    }
}));

app.set('view engine', 'handlebars');

// Configurações para processar dados de formulários
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(middlewares.logRegister);
app.use(middlewares.sessionControl);

app.use(routes);

app.listen(8081, function () {
    console.log("Servidor no http://localhost:8081");
});