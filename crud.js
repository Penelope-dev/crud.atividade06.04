import {
  database,
  ref,
  set,
  push,
  onValue,
  remove,
  update,
} from "./firebaseConfig.js";

class CrudEscolar {
  constructor() {
    this.alunosRef = ref(database, "alunos");
    this.atividadesRef = ref(database, "atividades");
  }

  async criarAluno(nome) {
    try {
      const novoAlunoRef = push(this.alunosRef);
      await set(novoAlunoRef, {
        id: novoAlunoRef.key,
        nome: nome.trim(),
        dataCriacao: new Date().toISOString(),
      });
      return { sucesso: true, id: novoAlunoRef.key, nome: nome };
    } catch (error) {
      console.error("❌ Erro ao criar aluno:", error);
      return { sucesso: false, erro: error.message };
    }
  }

  lerAlunos(callback) {
    onValue(this.alunosRef, (snapshot) => {
      const alunos = snapshot.val();
      const alunosArray = [];

      if (alunos) {
        Object.keys(alunos).forEach((key) => {
          alunosArray.push({
            id: key,
            nome: alunos[key].nome,
            dataCriacao: alunos[key].dataCriacao,
          });
        });
      }

      callback(alunosArray);
    });
  }

  async atualizarAluno(id, novoNome) {
    try {
      const alunoRef = ref(database, `alunos/${id}`);
      await update(alunoRef, {
        nome: novoNome.trim(),
        dataAtualizacao: new Date().toISOString(),
      });
      return { sucesso: true, id: id, nome: novoNome };
    } catch (error) {
      console.error("❌ Erro ao atualizar aluno:", error);
      return { sucesso: false, erro: error.message };
    }
  }

  async removerAluno(id) {
    try {
      const alunoRef = ref(database, `alunos/${id}`);
      await remove(alunoRef);
      return { sucesso: true, id: id };
    } catch (error) {
      console.error("❌ Erro ao remover aluno:", error);
      return { sucesso: false, erro: error.message };
    }
  }

  async criarAtividade(aluno, materia, titulo, nota) {
    try {
      const novaAtividadeRef = push(this.atividadesRef);

      const atividade = {
        id: novaAtividadeRef.key,
        aluno: aluno.trim(),
        materia: materia,
        titulo: titulo.trim(),
        nota: parseFloat(nota),
        status: this.calcularStatus(parseFloat(nota)),
        dataCriacao: new Date().toISOString(),
      };

      await set(novaAtividadeRef, atividade);
      return { sucesso: true, id: novaAtividadeRef.key, atividade: atividade };
    } catch (error) {
      console.error("❌ Erro ao criar atividade:", error);
      return { sucesso: false, erro: error.message };
    }
  }

  lerAtividades(callback) {
    onValue(this.atividadesRef, (snapshot) => {
      const atividades = snapshot.val();
      const atividadesArray = [];

      if (atividades) {
        Object.keys(atividades).forEach((key) => {
          atividadesArray.push({
            id: key,
            aluno: atividades[key].aluno,
            materia: atividades[key].materia,
            titulo: atividades[key].titulo,
            nota: atividades[key].nota,
            status:
              atividades[key].status ||
              this.calcularStatus(atividades[key].nota),
            dataCriacao: atividades[key].dataCriacao,
          });
        });

        atividadesArray.sort(
          (a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao)
        );
      }

      callback(atividadesArray);
    });
  }

  async atualizarAtividade(id, dadosAtualizados) {
    try {
      const atividadeRef = ref(database, `atividades/${id}`);

      if (dadosAtualizados.nota) {
        dadosAtualizados.status = this.calcularStatus(
          parseFloat(dadosAtualizados.nota)
        );
      }

      dadosAtualizados.dataAtualizacao = new Date().toISOString();

      await update(atividadeRef, dadosAtualizados);
      return { sucesso: true, id: id };
    } catch (error) {
      console.error("❌ Erro ao atualizar atividade:", error);
      return { sucesso: false, erro: error.message };
    }
  }

  async removerAtividade(id) {
    try {
      const atividadeRef = ref(database, `atividades/${id}`);
      await remove(atividadeRef);
      return { sucesso: true, id: id };
    } catch (error) {
      console.error("❌ Erro ao remover atividade:", error);
      return { sucesso: false, erro: error.message };
    }
  }

  calcularStatus(nota) {
    if (nota >= 6) return "aprovado";
    if (nota >= 4) return "recuperacao";
    return "reprovado";
  }

  getStatusTexto(status, nota) {
    const statusAtual = status || this.calcularStatus(nota);
    switch (statusAtual) {
      case "aprovado":
        return "✅ Aprovado";
      case "recuperacao":
        return "⚠️ Recuperação";
      case "reprovado":
        return "❌ Reprovado";
      default:
        return "❓ Desconhecido";
    }
  }

  getStatusClasse(status, nota) {
    const statusAtual = status || this.calcularStatus(nota);
    switch (statusAtual) {
      case "aprovado":
        return "status-aprovado";
      case "recuperacao":
        return "status-recuperacao";
      case "reprovado":
        return "status-reprovado";
      default:
        return "";
    }
  }

  calcularMediaPorMateria(atividades) {
    const materias = {};

    atividades.forEach((atividade) => {
      const materia = atividade.materia;
      if (!materias[materia]) {
        materias[materia] = {
          totalNotas: 0,
          quantidade: 0,
          aprovados: 0,
          recuperacao: 0,
          reprovados: 0,
        };
      }

      materias[materia].totalNotas += atividade.nota;
      materias[materia].quantidade++;

      if (atividade.nota >= 6) materias[materia].aprovados++;
      else if (atividade.nota >= 4) materias[materia].recuperacao++;
      else materias[materia].reprovados++;
    });

    const resultado = {};
    for (const [materia, dados] of Object.entries(materias)) {
      resultado[materia] = {
        media: (dados.totalNotas / dados.quantidade).toFixed(1),
        totalAtividades: dados.quantidade,
        aprovados: dados.aprovados,
        recuperacao: dados.recuperacao,
        reprovados: dados.reprovados,
      };
    }

    return resultado;
  }

  calcularEstatisticasGerais(atividades) {
    if (!atividades || atividades.length === 0) {
      return {
        total: 0,
        media: 0,
        aprovados: 0,
        recuperacao: 0,
        reprovados: 0,
      };
    }

    let somaNotas = 0;
    let aprovados = 0;
    let recuperacao = 0;
    let reprovados = 0;

    atividades.forEach((atividade) => {
      somaNotas += atividade.nota;
      if (atividade.nota >= 6) aprovados++;
      else if (atividade.nota >= 4) recuperacao++;
      else reprovados++;
    });

    return {
      total: atividades.length,
      media: (somaNotas / atividades.length).toFixed(1),
      aprovados: aprovados,
      recuperacao: recuperacao,
      reprovados: reprovados,
    };
  }

  calcularMediasPorAlunoEMateria(atividades) {
    const alunosMaterias = {};

    atividades.forEach((atividade) => {
      const aluno = atividade.aluno;
      const materia = atividade.materia;

      if (!alunosMaterias[aluno]) {
        alunosMaterias[aluno] = {};
      }

      if (!alunosMaterias[aluno][materia]) {
        alunosMaterias[aluno][materia] = {
          notas: [],
          total: 0,
          quantidade: 0,
        };
      }

      alunosMaterias[aluno][materia].notas.push(atividade.nota);
      alunosMaterias[aluno][materia].total += atividade.nota;
      alunosMaterias[aluno][materia].quantidade++;
    });

    const resultado = {};
    for (const [aluno, materias] of Object.entries(alunosMaterias)) {
      resultado[aluno] = {};
      for (const [materia, dados] of Object.entries(materias)) {
        const media = dados.total / dados.quantidade;
        resultado[aluno][materia] = {
          media: media.toFixed(1),
          mediaNum: media,
          notas: dados.notas,
          quantidade: dados.quantidade,
          status: this.calcularStatus(media),
        };
      }
    }

    return resultado;
  }
}

const crudEscolar = new CrudEscolar();
export default crudEscolar;
