const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cadaluno = require("../models/cad.models");
const cadprof = require("../models/cadprof.models");

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { matricula, senha, tipo } = req.body;

        if (!matricula || !senha || !tipo) {
            return res.status(400).json({ erro: "Informe matrícula, senha e tipo" });
        }

        let Model;
        if (tipo === "aluno") Model = cadaluno;
        else if (tipo === "professor") Model = cadprof;
        else return res.status(400).json({ erro: "Tipo deve ser 'aluno' ou 'professor'" });

        const usuario = await Model.findOne({ where: { matricula } });
        const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senha));
        if (!senhaCorreta) {
            return res.status(401).json({ erro: "Matrícula ou senha inválidos" });
        }

        const token = jwt.sign(
            { id: usuario.id, nome: usuario.nome, tipo },
            process.env.JWT_SECRET,
            { expiresIn: "8h" }
        );

        res.status(200).json({
            token,
            usuario: { id: usuario.id, nome: usuario.nome, tipo },
        });
    } catch (error) {
        console.error("login error:", error);
        return res.status(500).json({ erro: "Erro ao fazer login" });
    }
});

module.exports = router;
