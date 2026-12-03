const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {
    const header = req.headers.authorization || "";
    const match = /^Bearer\s+(\S+)$/i.exec(header);

    if (!match) {
        return res.status(401).json({ erro: "Você precisa estar logado" });
    }

    try {
        req.usuario = jwt.verify(match[1], process.env.JWT_SECRET, {
            algorithms: ["HS256"],
        });
        return next();
    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).json({ erro: "Token inválido ou expirado. Faça login novamente" });
        }

        return next(error);
    }
}

function permitir(...tiposPermitidos) {
    return (req, res, next) => {
        if (!req.usuario || !tiposPermitidos.includes(req.usuario.tipo)) {
            return res.status(403).json({ erro: "Você não tem permissão para acessar isso" });
        }

        return next();
    };
}

module.exports = { autenticar, permitir };
