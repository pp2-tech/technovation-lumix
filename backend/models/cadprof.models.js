const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");
const db = require("../config/db.js");

const cadprof = db.define (
    "professores",
    {
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            allowNull: false,
            primaryKey: true,
        },
        matricula: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        senha: {
            type: DataTypes.STRING,
            allowNull: false,
        }
    },
    {
        tableName: "professores",
        timestamps: false,
        hooks: {
            beforeCreate: async (professor) => {
                professor.senha = await bcrypt.hash(professor.senha, 10);
            },
            beforeUpdate: async (professor) => {
                if (professor.changed("senha")) {
                    professor.senha = await bcrypt.hash(professor.senha, 10);
                }
            },
        },
    }
);

cadprof.prototype.toJSON = function () {
    const valores = { ...this.get() };
    delete valores.senha;
    return valores;
};

module.exports = cadprof;