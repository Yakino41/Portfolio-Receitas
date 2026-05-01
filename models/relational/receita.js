module.exports = (sequelize, DataTypes) => {
    return sequelize.define('receita', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false
        },
        ingredientes: {
            type: DataTypes.STRING,
            allowNull: false
        },
        preparo: {
            type: DataTypes.STRING,
            allowNull: false
        },
        imagem: {
            type: DataTypes.STRING,
            allowNull: false
        },
        categoriaid: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'receitas',
        timestamps: false
    });
};