const express = require("express");
const router = express.Router();
const cadaluno = require("../models/cad.models");
router.use(express.json());

router.post ("/", async function (req, res) {
    try {
        const aluno = await cadaluno.findByPk(req.body.id);
        if (!aluno) {
            return res.status(404).json({ erro: "Aluno não encontrado" });
        }

        await aluno.destroy();
        res.status(200).json({ sucesso: "foi um sucesso" });
    } catch (error) {
        console.error('deletaluno error:', error);
        res.status(500).json({ erro: error.message });
    };
});

module.exports = router; 