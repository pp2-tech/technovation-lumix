const express = require("express");
const router = express.Router();
const cadaluno = require("../models/cad.models.js");
router.use(express.json());

router.put ("/", async function(req, res){
    try{
        console.log('atualizaalun body:', req.body);
        const aluno = await cadaluno.findByPk(req.body.id);
        if (!aluno) {
            return res.status(404).json({ erro: "Aluno não encontrado" });
        }

        if (req.usuario.tipo === "aluno" && req.usuario.id !== aluno.id) {
            return res.status(403).json({ erro: "Você só pode atualizar o próprio cadastro" });
        }

        const dadosAtualizados = {
            nome: req.body.nome,
            email: req.body.email,
        };
        if (typeof req.body.senha === "string" && req.body.senha.length > 0) {
            dadosAtualizados.senha = req.body.senha;
        }

        await aluno.update(dadosAtualizados);

        res.status(200).json(aluno);
    } catch (error) {
        console.error('atualizaalun error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;