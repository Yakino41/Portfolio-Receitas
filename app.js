const express = require('express');
const routes = require('./routers/route');
const handlebars = require('express-handlebars');
const session = require('express-session');
const middlewares = require('./middlewares/middlewares');
var cookieParser = require('cookie-parser');

const app = express();
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: 'textosecreto',
    cookie: { maxAge: 30 * 60 * 1000 }
}));

app.use(cookieParser());

app.engine('handlebars', handlebars.engine({
    defaultLayout: 'main',
    helpers: {
        eq: (a, b) => a == b
    }
}));
app.set('view engine', 'handlebars');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(middlewares.logRegister);
app.use(middlewares.sessionControl);

app.use(routes);

app.listen(8081, function () {
    console.log("Servidor no http://localhost:8081");
});