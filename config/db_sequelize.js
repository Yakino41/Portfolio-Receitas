const Sequelize = require('sequelize');
const sequelize = new Sequelize('postgres', 'postgres', 'utfpr', {
    host: 'localhost',
    dialect: 'postgres'
});

var db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;
db.Usuario = require('../models/relational/usuario.js')
    (sequelize, Sequelize);
db.Receita = require('../models/relational/receita.js')
    (sequelize, Sequelize);
db.Categoria = require('../models/relational/categoria.js')
    (sequelize, Sequelize);
db.Categoria.hasMany(db.Receita,
    { foreignKey: 'categoriaid', onDelete: 'NO ACTION' });
module.exports = db;