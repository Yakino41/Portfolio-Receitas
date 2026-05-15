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
        descricao: {
            type: DataTypes.STRING,
            allowNull: false
        },
        linkExterno: {
            type: DataTypes.STRING,
            allowNull: false
        },
        photoUrls: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: []
        }
    }, {
        tableName: 'receitas',
        timestamps: true
    });
};