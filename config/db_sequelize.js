const Sequelize = require('sequelize');
const sequelize = new Sequelize('web2_db', 'postgres', '1234', {
    host: 'localhost',
    dialect: 'postgres'
});

var db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Importação dos modelos básicos
db.Usuario    = require('../models/relational/usuario.js')(sequelize, Sequelize);
db.Receita    = require('../models/relational/receita.js')(sequelize, Sequelize);
db.Categoria  = require('../models/relational/categoria.js')(sequelize, Sequelize);
db.Habilidade = require('../models/relational/habilidade.js')(sequelize, Sequelize);

// Tabela intermediária com campo extra — N:N entre Usuario e Habilidade
// Precisa ser um modelo explícito porque tem o campo 'nivel' (0 a 10)
db.AlunoHabilidade = sequelize.define('AlunoHabilidade', {
    nivel: {
        type: Sequelize.INTEGER,
        defaultValue: 0
    }
}, { 
    tableName: 'AlunoHabilidade',
    timestamps: true 
});

// N:N Receita <-> Categoria
db.Categoria.belongsToMany(db.Receita, { through: 'CategoriaReceita' });
db.Receita.belongsToMany(db.Categoria, { through: 'CategoriaReceita' });

// N:N Receita <-> Usuario
db.Receita.belongsToMany(db.Usuario, { through: 'ReceitaAluno' });
db.Usuario.belongsToMany(db.Receita, { through: 'ReceitaAluno' });

// --- N:N Usuario <-> Habilidade 
db.Usuario.belongsToMany(db.Habilidade, {
    through: db.AlunoHabilidade, // Usando o modelo definido acima
    as: 'habilidades',
    foreignKey: 'usuarioId'
});

db.Habilidade.belongsToMany(db.Usuario, {
    through: db.AlunoHabilidade, // Usando o modelo definido acima
    as: 'alunos',
    foreignKey: 'habilidadeId'
});

module.exports = db;