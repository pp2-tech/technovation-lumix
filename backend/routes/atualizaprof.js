const express = require("express");
const router = express.Router();
const cadprof = require("../models/cadprof.models.js");
router.use(express.json());

router.put("/", async function(req, res) {
    try {
        const professor = await cadprof.findByPk(req.body.id);
        if (!professor) {
            return res.status(404).json({ erro: "Professor não encontrado" });
        }

        const dadosAtualizados = {
            nome: req.body.nome,
            email: req.body.email,
        };
        if (typeof req.body.senha === "string" && req.body.senha.length > 0) {
            dadosAtualizados.senha = req.body.senha;
        }

        await professor.update(dadosAtualizados);

        return res.status(200).json(professor);
    } catch (error) {
        console.error("atualizaprof error:", error);
        return res.status(500).json({ erro: "Erro ao atualizar professor" });
    }
});

module.exports = router;