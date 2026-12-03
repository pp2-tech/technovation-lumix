// Popula o banco com dados de teste.
// Rode na pasta backend com: node seed.js
// Pode rodar mais de uma vez: quem já existe (mesma matrícula/nome) não é duplicado.

const db = require("./config/db");
const cadprof = require("./models/cadprof.models");
const cadaluno = require("./models/cad.models");
const Editais = require("./models/Editais.models");
const Intermediaria = require("./models/Intermediaria.js");
const Tempo = require("./models/tempo.models.js");

const professores = [
    { nome: "Carlos Souza", matricula: "PROF001", email: "carlos@escola.com", senha: "123456" },
    { nome: "Mariana Alves", matricula: "PROF002", email: "mariana@escola.com", senha: "123456" },
    { nome: "Roberto Dias", matricula: "PROF003", email: "roberto@escola.com", senha: "123456" },
];

const alunos = [
    { nome: "Ana Lima", matricula: "ALU001", email: "ana@escola.com", senha: "123456" },
    { nome: "Bruno Costa", matricula: "ALU002", email: "bruno@escola.com", senha: "123456" },
    { nome: "Camila Rocha", matricula: "ALU003", email: "camila@escola.com", senha: "123456" },
    { nome: "Diego Martins", matricula: "ALU004", email: "diego@escola.com", senha: "123456" },
    { nome: "Elisa Ferreira", matricula: "ALU005", email: "elisa@escola.com", senha: "123456" },
];

const editais = [
    { nome: "Edital de Monitoria 2026", descricao: "Seleção de monitores para o semestre 2026.1", carga_minima: 40 },
    { nome: "Edital de Iniciação Científica 2026", descricao: "Bolsas de pesquisa para alunos de graduação", carga_minima: 80 },
    { nome: "Edital de Extensão 2026", descricao: "Projetos de extensão com a comunidade", carga_minima: 60 },
];

// Cria o registro se ainda não existir (busca pelo campo informado)
async function criarSeNaoExistir(Model, dados, campo) {
    const [registro] = await Model.findOrCreate({
        where: { [campo]: dados[campo] },
        defaults: dados,
    });
    return registro;
}

async function seed() {
    try {
        await db.authenticate();
        await db.sync();

        const profs = [];
        for (const p of professores) profs.push(await criarSeNaoExistir(cadprof, p, "matricula"));

        const alns = [];
        for (const a of alunos) alns.push(await criarSeNaoExistir(cadaluno, a, "matricula"));

        const edts = [];
        for (const e of editais) edts.push(await criarSeNaoExistir(Editais, e, "nome"));

        // Liga professor + aluno + edital
        const vinculos = [
            { professores: profs[0].id, alunos: alns[0].id, editais: edts[0].id },
            { professores: profs[0].id, alunos: alns[1].id, editais: edts[0].id },
            { professores: profs[1].id, alunos: alns[2].id, editais: edts[1].id },
            { professores: profs[1].id, alunos: alns[3].id, editais: edts[1].id },
            { professores: profs[2].id, alunos: alns[4].id, editais: edts[2].id },
        ];

        const inters = [];
        for (const v of vinculos) {
            const [registro] = await Intermediaria.findOrCreate({ where: v, defaults: v });
            inters.push(registro);
        }

        // Registros de tempo (só cria se a tabela estiver vazia, para não duplicar)
        if ((await Tempo.count()) === 0) {
            await Tempo.bulkCreate([
                { id_inter: inters[0].id, hora_inicio: "2026-12-01T08:00:00-03:00", hora_final: "2026-12-01T10:30:00-03:00" },
                { id_inter: inters[0].id, hora_inicio: "2026-12-02T14:00:00-03:00", hora_final: "2026-12-02T17:00:00-03:00" },
                { id_inter: inters[1].id, hora_inicio: "2026-12-01T09:00:00-03:00", hora_final: "2026-12-01T12:00:00-03:00" },
                { id_inter: inters[2].id, hora_inicio: "2026-12-02T08:00:00-03:00", hora_final: "2026-12-02T11:00:00-03:00" },
                { id_inter: inters[3].id, hora_inicio: "2026-12-03T13:00:00-03:00", hora_final: "2026-12-03T16:30:00-03:00" },
                { id_inter: inters[4].id, hora_inicio: "2026-12-03T08:30:00-03:00", hora_final: "2026-12-03T12:00:00-03:00" },
            ]);
        }

        console.log("Dados inseridos com sucesso!");
        console.log(`Professores: ${profs.length} | Alunos: ${alns.length} | Editais: ${edts.length} | Vínculos: ${inters.length} | Tempos: ${await Tempo.count()}`);
    } catch (error) {
        console.error("Erro ao popular o banco:", error.message);
    } finally {
        await db.close();
    }
}

seed();
