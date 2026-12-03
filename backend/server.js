require('dotenv').config();
const express = require('express');
const cors = require('cors');
const server = express();
const db = require('./config/db');
const { autenticar, permitir } = require('./middlewares/auth');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET precisa estar configurada com pelo menos 32 caracteres");
}

server.use(cors());
server.use(express.json());

const login = require("./routes/login.js");

//editais//
const cadastrarEditais = require("./routes/cadastroEditais.js");
const deletarEditais = require("./routes/deletarEditais.js");
const atualizarEditais = require("./routes/atualizarEditais.js");
const verEditais = require("./routes/verEditais.js");
const verEsitalEspecifico = require('./routes/verEditalEspecifico.js');

//cadastros//
const cadalunos = require("./routes/cadaluno.js");
const cadprof = require("./routes/cadprof.js");
const deletaluno = require("./routes/deletaluno.js");
const deletprof = require("./routes/deletprof.js");
const atualizaalun = require("./routes/atualizaalun.js");
const atualizaprof = require("./routes/atualizaprof.js");
const verAlunos = require("./routes/verAlunos.js");
const verProfessores = require("./routes/verProfessores.js");
const intermediaria = require("./routes/intermediaria.js");
const verIntermediaria = require("./routes/verIntermediaria.js");
const tempo = require("./routes/tempo.js");
const verTempo = require("./routes/verTempo.js");
const atualizarTempo = require("./routes/atualizarTempo.js");
const deletarTempo = require("./routes/deletarTempo.js");

const logado = [autenticar];
const soProfessor = [autenticar, permitir("professor")];
const alunoOuProfessor = [autenticar, permitir("aluno", "professor")];

server.use('/login', login);
server.use("/cadalunos", cadalunos);

//editais//
server.use('/cadastrarEditais', soProfessor, cadastrarEditais);
server.use('/deletarEditais', soProfessor, deletarEditais);
server.use('/atualizarEditais', soProfessor, atualizarEditais);
server.use('/verEditais', logado, verEditais);
server.use('/verEditalEspecifico', logado, verEsitalEspecifico);

//cadastros//
server.use('/verAlunos', soProfessor, verAlunos);
server.use('/verProfessores', soProfessor, verProfessores);
server.use("/cadprof", soProfessor, cadprof);
server.use("/deletaluno", soProfessor, deletaluno);
server.use("/deletprof", soProfessor, deletprof);
server.use("/atualizaalun", alunoOuProfessor, atualizaalun);
server.use("/atualizaprof", soProfessor, atualizaprof);
server.use('/intermediariaCadastro', soProfessor, intermediaria);
server.use('/verIntermediaria', logado, verIntermediaria);
server.use('/tempoCadastro', alunoOuProfessor, tempo);
server.use('/verTempo', logado, verTempo);
server.use('/atualizarTempo', soProfessor, atualizarTempo);
server.use('/deletarTempo', soProfessor, deletarTempo);

async function testDBConnection() {
    try {
        await db.authenticate();
        await db.sync();
        const port = process.env.PORT || 3006;
        server.listen(port, () => {
            console.log(`Server rodando na porta ${port}`);
        });
    } catch (error) {
        console.error('erro ao conectar:', error);
    }
}

testDBConnection();
