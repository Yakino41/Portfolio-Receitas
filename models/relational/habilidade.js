module.exports = (sequelize, DataTypes) => {
    return sequelize.define('habilidade', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        tableName: 'habilidades',
        timestamps: true
    });
};