const Sequelize = require('sequelize');
const sequelize = new Sequelize('web2_db', 'postgres', '1234', {
    host: 'localhost',
    dialect: 'postgres'
});

var db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Usuario   = require('../models/relational/usuario.js')(sequelize, Sequelize);
db.Receita   = require('../models/relational/receita.js')(sequelize, Sequelize);
db.Categoria = require('../models/relational/categoria.js')(sequelize, Sequelize);
db.Habilidade = require('../models/relational/habilidade.js')(sequelize, Sequelize);

// N:N Receita <-> Categoria
db.Categoria.belongsToMany(db.Receita,   { through: 'CategoriaReceita' });
db.Receita.belongsToMany(db.Categoria,   { through: 'CategoriaReceita' });

// N:N Receita <-> Usuario (alunos responsaveis pela receita)
db.Receita.belongsToMany(db.Usuario, { through: 'ReceitaAluno' });
db.Usuario.belongsToMany(db.Receita, { through: 'ReceitaAluno' });

// N:N Usuario <-> Habilidade (com campo nivel 0-10)
db.Usuario.belongsToMany(db.Habilidade, {
    through: 'AlunoHabilidade',
    as: 'habilidades'
});
db.Habilidade.belongsToMany(db.Usuario, {
    through: 'AlunoHabilidade',
    as: 'alunos'
});

module.exports = db;