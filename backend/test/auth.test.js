const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "backend-tests-jwt-secret-with-at-least-32-characters";

const cadaluno = require("../models/cad.models");
const cadprof = require("../models/cadprof.models");
const loginRouter = require("../routes/login");
const { autenticar, permitir } = require("../middlewares/auth");

const originalAlunoFindOne = cadaluno.findOne;
const originalProfessorFindOne = cadprof.findOne;
const loginHandler = loginRouter.stack.find((layer) => layer.route).route.stack[0].handle;

after(() => {
    cadaluno.findOne = originalAlunoFindOne;
    cadprof.findOne = originalProfessorFindOne;
});

function createResponse() {
    return {
        statusCode: 200,
        body: undefined,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
}

test("user models hash passwords on create/update and omit them from JSON", async () => {
    for (const Model of [cadaluno, cadprof]) {
        const usuario = Model.build({
            nome: "Usuário de teste",
            matricula: "TEST-1",
            senha: "senha-original",
        });

        await Model.runHooks("beforeCreate", usuario);
        assert.notEqual(usuario.senha, "senha-original");
        assert.equal(await bcrypt.compare("senha-original", usuario.senha), true);
        assert.equal(Object.hasOwn(usuario.toJSON(), "senha"), false);

        usuario.senha = "senha-nova";
        await Model.runHooks("beforeUpdate", usuario);
        assert.equal(await bcrypt.compare("senha-nova", usuario.senha), true);
    }
});

test("login validates credentials, hashes, roles, and signs a token", async () => {
    const aluno = {
        id: 11,
        nome: "Aluno de teste",
        senha: await bcrypt.hash("senha-aluno", 10),
    };
    const professor = {
        id: 22,
        nome: "Professor de teste",
        senha: await bcrypt.hash("senha-professor", 10),
    };

    cadaluno.findOne = async ({ where }) => where.matricula === "ALU-11" ? aluno : null;
    cadprof.findOne = async ({ where }) => where.matricula === "PROF-22" ? professor : null;

    const invalidRequest = createResponse();
    await loginHandler({ body: { matricula: "ALU-11", senha: "senha-aluno" } }, invalidRequest);
    assert.equal(invalidRequest.statusCode, 400);

    const badPassword = createResponse();
    await loginHandler({
        body: { matricula: "ALU-11", senha: "senha-errada", tipo: "aluno" },
    }, badPassword);
    assert.equal(badPassword.statusCode, 401);

    for (const [tipo, matricula, senha, usuarioEsperado] of [
        ["aluno", "ALU-11", "senha-aluno", aluno],
        ["professor", "PROF-22", "senha-professor", professor],
    ]) {
        const response = createResponse();
        await loginHandler({ body: { matricula, senha, tipo } }, response);

        assert.equal(response.statusCode, 200);
        assert.deepEqual(response.body.usuario, {
            id: usuarioEsperado.id,
            nome: usuarioEsperado.nome,
            tipo,
        });
        assert.equal(jwt.verify(response.body.token, process.env.JWT_SECRET).id, usuarioEsperado.id);
    }
});

test("authentication middleware rejects missing tokens and enforces roles", () => {
    const missingResponse = createResponse();
    let nextCalled = false;
    autenticar({ headers: {} }, missingResponse, () => {
        nextCalled = true;
    });
    assert.equal(missingResponse.statusCode, 401);
    assert.equal(nextCalled, false);

    const token = jwt.sign(
        { id: 22, tipo: "professor" },
        process.env.JWT_SECRET,
        { algorithm: "HS256" }
    );
    const request = { headers: { authorization: `Bearer ${token}` } };
    const response = createResponse();
    autenticar(request, response, () => {
        nextCalled = true;
    });
    assert.equal(nextCalled, true);

    const forbiddenResponse = createResponse();
    permitir("aluno")(
        { usuario: request.usuario },
        forbiddenResponse,
        () => assert.fail("Professor não deve passar pela permissão de aluno")
    );
    assert.equal(forbiddenResponse.statusCode, 403);
});
