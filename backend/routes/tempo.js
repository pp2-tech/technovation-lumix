const express = require("express");
const router = express.Router();
const Tempo = require("../models/tempo.models.js");
const Intermediaria = require("../models/Intermediaria.js");
router.use(express.json());

router.post("/", async (req, res) => {
    try {
        const vinculo = await Intermediaria.findByPk(req.body.id_inter);
        if (!vinculo) {
            return res.status(404).json({ erro: "Vínculo (intermediária) não encontrado" });
        }

        if (req.usuario.tipo === "aluno" && vinculo.alunos !== req.usuario.id) {
            return res.status(403).json({ erro: "Você só pode registrar o seu próprio tempo" });
        }

        const novoTempo = await Tempo.create({
            id_inter: vinculo.id,
            prof: vinculo.professores,
            edit: vinculo.editais,
            aluno: vinculo.alunos,
            hora_inicio: req.body.hora_inicio,
            hora_final: req.body.hora_final
        });
        res.status(201).json({ message: "Tempo salvo com sucesso", data: novoTempo });
    } catch (error) {
        console.error("tempo create error:", error);
        res.status(500).json({ error: error.message || "Erro ao salvar tempo" });
    }
});

module.exports = router;
