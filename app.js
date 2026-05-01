const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const express = require('express');
const routes = require('./routers/route');
const handlebars = require('express-handlebars');
const session = require('express-session');
const middlewares = require('./middlewares/middlewares');
var cookieParser = require('cookie-parser');

const app = express();
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));
// sessão
app.use(session({
    secret: 'textosecreto',
    cookie: { maxAge: 30 * 60 * 1000 }
}));

// cookies
app.use(cookieParser());

// template engine
app.engine('handlebars', handlebars.engine({ defaultLayout: 'main' }));
app.set('view engine', 'handlebars');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(middlewares.logRegister, middlewares.sessionControl)
app.use(routes);


app.use(
    express.urlencoded({
        extended: true
    })
)

app.listen(8081, function () {
    console.log("Servidor no http://localhost:8081")
});