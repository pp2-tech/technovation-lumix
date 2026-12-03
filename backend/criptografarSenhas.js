// Criptografa as senhas que foram salvas ANTES do bcrypt (em texto puro).
// Rode uma vez na pasta backend com: node criptografarSenhas.js
// É seguro rodar de novo: senhas que já estão criptografadas são puladas.

const bcrypt = require("bcryptjs");
const db = require("./config/db");
const cadaluno = require("./models/cad.models");
const cadprof = require("./models/cadprof.models");

// Toda senha do bcrypt começa com $2a$, $2b$ ou $2y$ e tem 60 caracteres
function jaCriptografada(senha) {
    return /^\$2[aby]\$\d{2}\$/.test(senha) && senha.length === 60;
}

async function criptografar(Model, nomeTabela) {
    const usuarios = await Model.findAll();
    let atualizados = 0;

    for (const usuario of usuarios) {
        if (jaCriptografada(usuario.senha)) continue;

        const hash = await bcrypt.hash(usuario.senha, 10);

        // hooks: false para o hook do model não criptografar de novo
        await Model.update(
            { senha: hash },
            { where: { id: usuario.id }, hooks: false }
        );
        atualizados++;
    }

    console.log(`${nomeTabela}: ${atualizados} senha(s) criptografada(s), ${usuarios.length - atualizados} já estavam ok`);
}

async function main() {
    try {
        await db.authenticate();
        await criptografar(cadaluno, "Alunos");
        await criptografar(cadprof, "Professores");
        console.log("Pronto!");
    } catch (error) {
        console.error("Erro:", error.message);
    } finally {
        await db.close();
    }
}

main();
