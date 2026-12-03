const express = require("express");
const router = express.Router();
const cadprof = require("../models/cadprof.models");
router.use(express.json());

router.post ("/", async function (req, res) {
    try {
        const professor = await cadprof.findByPk(req.body.id);
        if (!professor) {
            return res.status(404).json({ erro: "Professor não encontrado" });
        }

        await professor.destroy();
        res.status(200).json({ sucesso: "foi um sucesso" });
    } catch (error) {
        console.error('deletprof error:', error);
        res.status(500).json({ erro: error.message });
    };
});

module.exports = router;