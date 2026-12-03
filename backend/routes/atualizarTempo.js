const express = require("express");
const router = express.Router();
const Tempo = require("../models/tempo.models.js");
const Intermediaria = require("../models/Intermediaria.js");
router.use(express.json());

router.put("/", async (req, res) => {
    try {
        const tempo = await Tempo.findByPk(req.body.id);
        if (!tempo) {
            return res.status(404).json({ erro: "Tempo nao encontrado" });
        }

        const dados = {
            hora_inicio: req.body.hora_inicio,
            hora_final: req.body.hora_final
        };

        if (req.body.id_inter) {
            const vinculo = await Intermediaria.findByPk(req.body.id_inter);
            if (!vinculo) {
                return res.status(404).json({ erro: "Vínculo (intermediária) não encontrado" });
            }
            dados.id_inter = vinculo.id;
            dados.prof = vinculo.professores;
            dados.edit = vinculo.editais;
            dados.aluno = vinculo.alunos;
        }

        await tempo.update(dados);

        res.status(200).json(tempo);
    } catch (error) {
        console.error("atualizarTempo error:", error);
        res.status(500).json({ erro: error.message });
    }
});

module.exports = router;
