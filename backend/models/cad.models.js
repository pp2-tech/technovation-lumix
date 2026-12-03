//Importa os tipos de dados do bd//
const { DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");
//importa a conexão com o bd//
const db = require("../config/db.js");

const cadaluno = db.define(
    "alunos",
    {
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            allowNull: false,
            autoIncrement: true,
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
            type: DataTypes.STRING(255),
            allowNull: false,
        }
    },
    {
        tableName: "alunos",
        timestamps: false,
        hooks: {
            beforeCreate: async (aluno) => {
                aluno.senha = await bcrypt.hash(aluno.senha, 10);
            },
            beforeUpdate: async (aluno) => {
                if (aluno.changed("senha")) {
                    aluno.senha = await bcrypt.hash(aluno.senha, 10);
                }
            },
        },
    }
);

cadaluno.prototype.toJSON = function () {
    const valores = { ...this.get() };
    delete valores.senha;
    return valores;
};

module.exports = cadaluno;