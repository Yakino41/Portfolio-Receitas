module.exports = (sequelize, DataTypes) => {
    return sequelize.define('usuarios', {
        login: {
            type: DataTypes.STRING,
            allowNull: false
        },
        senha: {
            type: DataTypes.STRING,
            allowNull: false
        },
        tipo: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        }
    }, {
        tableName: 'usuarios',
        timestamps: false
    });
};