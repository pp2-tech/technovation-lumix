const express = require("express");
const router = express.Router();
const Editais = require("../models/Editais.models");
router.use(express.json());

router.get("/:id", async (req, res) => {
    try {
        const editais = await Editais.findByPk(req.params.id);
        if (!editais) {
            return res.status(404).json({ erro: "Edital não encontrado" });
        }
        res.status(200).json(editais);
    } catch (error) {
        console.error('verEditalEspecifico error:', error);
        res.status(500).json({ erro: error.message });
    }
});

module.exports = router;