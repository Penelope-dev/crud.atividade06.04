import crudEscolar from "./crud.js";

class InterfaceEscolar {
  constructor() {
    this.btnCadastrarAluno = document.getElementById("btnCadastrarAluno");
    this.btnAdicionarAtividade = document.getElementById(
      "btnAdicionarAtividade"
    );
    this.nomeAlunoInput = document.getElementById("nomeAluno");
    this.alunoAtividadeSelect = document.getElementById("alunoAtividade");
    this.materiaSelect = document.getElementById("materia");
    this.tituloInput = document.getElementById("titulo");
    this.notaInput = document.getElementById("nota");
    this.alunosListaDiv = document.getElementById("alunosLista");
    this.tabelaAtividadesBody = document.getElementById("tabelaAtividades");
    this.totalAtividadesSpan = document.getElementById("totalAtividades");
    this.mediasMateriasDiv = document.getElementById("mediasMaterias");
    this.filtroAlunoSelect = document.getElementById("filtroAluno");
    this.filtroMateriaSelect = document.getElementById("filtroMateria");
    this.relatorioIndividualDiv = document.getElementById(
      "relatorioIndividual"
    );

    this.todasMaterias = [
      "Matemática",
      "Português",
      "Ciências",
      "História",
      "Geografia",
      "Inglês",
      "Artes",
      "Educação Física",
    ];

    this.alunos = [];
    this.atividades = [];

    this.init();
  }

  init() {
    console.log("🚀 Iniciando sistema...");
    this.carregarAlunos();
    this.carregarAtividades();
    this.configurarEventos();
  }

  configurarEventos() {
    this.btnCadastrarAluno?.addEventListener("click", () =>
      this.cadastrarAluno()
    );
    this.btnAdicionarAtividade?.addEventListener("click", () =>
      this.adicionarAtividade()
    );
    this.filtroAlunoSelect?.addEventListener("change", () =>
      this.atualizarRelatorioIndividual()
    );
    this.filtroMateriaSelect?.addEventListener("change", () =>
      this.atualizarRelatorioIndividual()
    );

    this.nomeAlunoInput?.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.cadastrarAluno();
    });
  }

  async cadastrarAluno() {
    const nome = this.nomeAlunoInput?.value.trim();
    if (!nome) {
      this.mostrarAlerta("⚠️ Digite o nome do aluno", "warning");
      return;
    }

    this.btnCadastrarAluno.disabled = true;
    this.btnCadastrarAluno.textContent = "⏳ Cadastrando...";

    const resultado = await crudEscolar.criarAluno(nome);

    this.btnCadastrarAluno.disabled = false;
    this.btnCadastrarAluno.textContent = "➕ Cadastrar";

    if (resultado.sucesso) {
      this.nomeAlunoInput.value = "";
      this.mostrarAlerta(`✅ Aluno "${nome}" cadastrado!`, "success");
    } else {
      this.mostrarAlerta(`❌ Erro: ${resultado.erro}`, "error");
    }
  }

  carregarAlunos() {
    crudEscolar.lerAlunos((alunos) => {
      this.alunos = alunos;
      this.atualizarSelectAlunos();
      this.atualizarListaAlunos();
      this.atualizarFiltroAlunos();
    });
  }

  atualizarSelectAlunos() {
    if (!this.alunoAtividadeSelect) return;
    this.alunoAtividadeSelect.innerHTML =
      '<option value="">Selecione um aluno</option>';

    this.alunos.forEach((aluno) => {
      const option = document.createElement("option");
      option.value = aluno.nome;
      option.textContent = aluno.nome;
      this.alunoAtividadeSelect.appendChild(option);
    });
  }

  atualizarFiltroAlunos() {
    if (!this.filtroAlunoSelect) return;
    this.filtroAlunoSelect.innerHTML =
      '<option value="">🎓 Selecione um aluno</option>';

    this.alunos.forEach((aluno) => {
      const option = document.createElement("option");
      option.value = aluno.nome;
      option.textContent = aluno.nome;
      this.filtroAlunoSelect.appendChild(option);
    });
  }

  atualizarListaAlunos() {
    if (!this.alunosListaDiv) return;

    if (this.alunos.length > 0) {
      this.alunosListaDiv.innerHTML = `
                <div class="alunos-tags">
                    <strong>📋 Alunos (${this.alunos.length}):</strong>
                    ${this.alunos
                      .map(
                        (aluno) =>
                          `<span class="aluno-tag">${this.escapeHtml(
                            aluno.nome
                          )}</span>`
                      )
                      .join("")}
                </div>
            `;
    } else {
      this.alunosListaDiv.innerHTML =
        '<p class="empty-message">📭 Nenhum aluno cadastrado</p>';
    }
  }

  async adicionarAtividade() {
    const aluno = this.alunoAtividadeSelect?.value;
    const materia = this.materiaSelect?.value;
    const titulo = this.tituloInput?.value.trim();
    const nota = this.notaInput?.value;

    if (!aluno) {
      this.mostrarAlerta("⚠️ Selecione um aluno", "warning");
      return;
    }
    if (!materia) {
      this.mostrarAlerta("⚠️ Selecione uma matéria", "warning");
      return;
    }
    if (!titulo) {
      this.mostrarAlerta("⚠️ Digite o título", "warning");
      return;
    }
    if (!nota || nota < 0 || nota > 10) {
      this.mostrarAlerta("⚠️ Nota entre 0 e 10", "warning");
      return;
    }

    this.btnAdicionarAtividade.disabled = true;
    this.btnAdicionarAtividade.textContent = "⏳ Adicionando...";

    const resultado = await crudEscolar.criarAtividade(
      aluno,
      materia,
      titulo,
      nota
    );

    this.btnAdicionarAtividade.disabled = false;
    this.btnAdicionarAtividade.textContent = "✅ Adicionar Atividade";

    if (resultado.sucesso) {
      this.alunoAtividadeSelect.value = "";
      this.materiaSelect.value = "";
      this.tituloInput.value = "";
      this.notaInput.value = "";
      this.mostrarAlerta("✅ Atividade adicionada!", "success");
    } else {
      this.mostrarAlerta(`❌ Erro: ${resultado.erro}`, "error");
    }
  }

  carregarAtividades() {
    crudEscolar.lerAtividades((atividades) => {
      this.atividades = atividades;
      this.atualizarTabelaAtividades();
      this.atualizarMediasPorMateria();
      this.atualizarEstatisticasGerais();
      this.atualizarRelatorioIndividual();
    });
  }

  atualizarTabelaAtividades() {
    if (!this.tabelaAtividadesBody) return;

    if (this.atividades.length === 0) {
      this.tabelaAtividadesBody.innerHTML = `<tr><td colspan="6" class="empty-state">📭 Nenhuma atividade cadastrada</td></tr>`;
      return;
    }

    this.tabelaAtividadesBody.innerHTML = "";

    this.atividades.forEach((atividade) => {
      const statusTexto = crudEscolar.getStatusTexto(
        atividade.status,
        atividade.nota
      );
      const statusClasse = crudEscolar.getStatusClasse(
        atividade.status,
        atividade.nota
      );

      const row = document.createElement("tr");
      row.innerHTML = `
                <td><strong>${this.escapeHtml(atividade.aluno)}</strong></td>
                <td>${this.escapeHtml(atividade.materia)}</td>
                <td>${this.escapeHtml(atividade.titulo)}</td>
                <td class="nota-cell">${atividade.nota.toFixed(1)}</td>
                <td><span class="status-badge ${statusClasse}">${statusTexto}</span></td>
                <td><button class="btn-delete" data-id="${
                  atividade.id
                }">🗑️ Excluir</button></td>
            `;

      row
        .querySelector(".btn-delete")
        .addEventListener("click", () => this.removerAtividade(atividade.id));
      this.tabelaAtividadesBody.appendChild(row);
    });
  }

  async removerAtividade(id) {
    if (!confirm("⚠️ Tem certeza?")) return;
    const resultado = await crudEscolar.removerAtividade(id);
    if (resultado.sucesso) {
      this.mostrarAlerta("🗑️ Atividade excluída!", "success");
    } else {
      this.mostrarAlerta(`❌ Erro: ${resultado.erro}`, "error");
    }
  }

  atualizarMediasPorMateria() {
    if (!this.mediasMateriasDiv) return;

    const medias = crudEscolar.calcularMediaPorMateria(this.atividades);
    const materias = Object.keys(medias).sort();

    if (materias.length === 0) {
      this.mediasMateriasDiv.innerHTML =
        '<p class="empty-message">📊 Nenhuma atividade</p>';
      return;
    }

    this.mediasMateriasDiv.innerHTML = "";

    materias.forEach((materia) => {
      const dados = medias[materia];
      const mediaNum = parseFloat(dados.media);
      let mediaClass = "media";
      if (mediaNum >= 6) mediaClass = "alta";
      else if (mediaNum >= 4) mediaClass = "media";
      else mediaClass = "baixa";

      const card = document.createElement("div");
      card.className = "materia-card";
      card.innerHTML = `
                <h4>${this.getIconeMateria(materia)} ${materia}</h4>
                <div class="materia-media ${mediaClass}">${dados.media}</div>
                <div class="materia-stats">
                    <div><div class="label">📝 Atividades</div><div class="value">${
                      dados.totalAtividades
                    }</div></div>
                    <div><div class="label">✅ Aprov.</div><div class="value">${
                      dados.aprovados
                    }</div></div>
                    <div><div class="label">⚠️ Recup.</div><div class="value">${
                      dados.recuperacao
                    }</div></div>
                    <div><div class="label">❌ Reprov.</div><div class="value">${
                      dados.reprovados
                    }</div></div>
                </div>
            `;
      this.mediasMateriasDiv.appendChild(card);
    });
  }

  atualizarEstatisticasGerais() {
    if (!this.totalAtividadesSpan) return;
    const stats = crudEscolar.calcularEstatisticasGerais(this.atividades);

    if (stats.total > 0) {
      this.totalAtividadesSpan.innerHTML = `${stats.total} atividade${
        stats.total !== 1 ? "s" : ""
      }`;
    } else {
      this.totalAtividadesSpan.innerHTML = "0 atividades";
    }
  }

  atualizarRelatorioIndividual() {
    if (!this.relatorioIndividualDiv) return;

    const alunoSelecionado = this.filtroAlunoSelect?.value || "";
    const materiaFiltro = this.filtroMateriaSelect?.value || "";

    if (!alunoSelecionado) {
      this.relatorioIndividualDiv.innerHTML = `<div class="empty-state">🎓 Selecione um aluno para ver o relatório individual</div>`;
      return;
    }

    const atividadesAluno = this.atividades.filter(
      (a) => a.aluno === alunoSelecionado
    );

    if (atividadesAluno.length === 0) {
      this.relatorioIndividualDiv.innerHTML = `
                <div class="aluno-relatorio">
                    <h4>🎓 ${this.escapeHtml(alunoSelecionado)}</h4>
                    <div class="empty-state">
                        📭 Nenhuma atividade encontrada para este aluno
                        <br>
                        <small>Adicione atividades para ver o desempenho</small>
                    </div>
                </div>
            `;
      return;
    }

    const mediasPorMateria = {};
    const materiasComAtividade = new Set();

    atividadesAluno.forEach((atividade) => {
      materiasComAtividade.add(atividade.materia);
      if (!mediasPorMateria[atividade.materia]) {
        mediasPorMateria[atividade.materia] = { notas: [], total: 0, qtd: 0 };
      }
      mediasPorMateria[atividade.materia].notas.push(atividade.nota);
      mediasPorMateria[atividade.materia].total += atividade.nota;
      mediasPorMateria[atividade.materia].qtd++;
    });

    let materiasParaExibir = [];
    if (materiaFiltro) {
      materiasParaExibir = [materiaFiltro];
    } else {
      materiasParaExibir = [...this.todasMaterias];
    }

    let somaGeral = 0;
    atividadesAluno.forEach((a) => (somaGeral += a.nota));
    const mediaGeral = (somaGeral / atividadesAluno.length).toFixed(1);
    const statusGeral = crudEscolar.calcularStatus(parseFloat(mediaGeral));
    const statusClasse = crudEscolar.getStatusClasse(statusGeral, mediaGeral);
    const statusTexto = crudEscolar.getStatusTexto(statusGeral, mediaGeral);

    let html = `
            <div class="aluno-relatorio">
                <div style="display: flex; justify-content: space-between; flex-wrap: wrap; margin-bottom: 20px;">
                    <div>
                        <h4>🎓 ${this.escapeHtml(alunoSelecionado)}</h4>
                        <p>📊 ${
                          atividadesAluno.length
                        } atividades realizadas</p>
                    </div>
                    <div style="text-align: right;">
                        <div>Média Geral</div>
                        <div style="font-size: 2em; font-weight: bold; color: ${
                          mediaGeral >= 6
                            ? "#28a745"
                            : mediaGeral >= 4
                            ? "#ffc107"
                            : "#dc3545"
                        }">${mediaGeral}</div>
                        <span class="status-badge ${statusClasse}">${statusTexto}</span>
                    </div>
                </div>
                <div class="materias-relatorio">
        `;

    for (const materia of materiasParaExibir) {
      if (mediasPorMateria[materia]) {
        const dados = mediasPorMateria[materia];
        const mediaMateria = (dados.total / dados.qtd).toFixed(1);
        const statusMateria = crudEscolar.calcularStatus(
          parseFloat(mediaMateria)
        );
        const statusMateriaClasse = crudEscolar.getStatusClasse(
          statusMateria,
          mediaMateria
        );
        const statusMateriaTexto = crudEscolar.getStatusTexto(
          statusMateria,
          mediaMateria
        );

        html += `
                    <div class="materia-item">
                        <div class="materia-nome">${this.getIconeMateria(
                          materia
                        )} ${materia}</div>
                        <div class="materia-notas">
                            <strong>Notas:</strong> ${dados.notas
                              .map((n) => n.toFixed(1))
                              .join(" • ")}
                        </div>
                        <div class="materia-media-final">
                            <strong>Média:</strong> 
                            <span style="font-size: 1.3em; font-weight: bold; color: ${
                              mediaMateria >= 6
                                ? "#28a745"
                                : mediaMateria >= 4
                                ? "#ffc107"
                                : "#dc3545"
                            }">
                                ${mediaMateria}
                            </span>
                            <span class="status-badge ${statusMateriaClasse}" style="margin-left: 10px;">${statusMateriaTexto}</span>
                        </div>
                        <div style="margin-top: 8px;">📝 ${
                          dados.qtd
                        } atividade(s)</div>
                    </div>
                `;
      } else {
        html += `
                    <div class="materia-item sem-atividade">
                        <div class="materia-nome">${this.getIconeMateria(
                          materia
                        )} ${materia}</div>
                        <div class="sem-atividade-mensagem">
                            ⚠️ <strong>Nenhuma atividade entregue</strong>
                            <br>
                            <small>Esta matéria não possui nenhuma atividade registrada para este aluno.</small>
                        </div>
                        <div class="materia-media-final" style="color: #999;">
                            <strong>Média:</strong> 
                            <span style="font-size: 1.3em; font-weight: bold; color: #999;">--</span>
                            <span class="status-badge" style="background: #f0f0f0; color: #999;">❓ Sem notas</span>
                        </div>
                    </div>
                `;
      }
    }

    html += `</div></div>`;
    this.relatorioIndividualDiv.innerHTML = html;
  }

  getIconeMateria(materia) {
    const icones = {
      Matemática: "📐",
      Português: "📖",
      Ciências: "🔬",
      História: "🏛️",
      Geografia: "🌍",
      Inglês: "🗽",
      Artes: "🎨",
      "Educação Física": "⚽",
    };
    return icones[materia] || "📚";
  }

  escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  mostrarAlerta(mensagem, tipo) {
    const alerta = document.createElement("div");
    alerta.textContent = mensagem;
    alerta.style.cssText = `
            position: fixed; top: 20px; right: 20px; padding: 15px 20px;
            border-radius: 10px; font-weight: 500; z-index: 1000;
            animation: slideIn 0.3s ease; box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        `;

    if (tipo === "success") {
      alerta.style.backgroundColor = "#d4edda";
      alerta.style.color = "#155724";
      alerta.style.borderLeft = "4px solid #28a745";
    } else if (tipo === "error") {
      alerta.style.backgroundColor = "#f8d7da";
      alerta.style.color = "#721c24";
      alerta.style.borderLeft = "4px solid #dc3545";
    } else {
      alerta.style.backgroundColor = "#fff3cd";
      alerta.style.color = "#856404";
      alerta.style.borderLeft = "4px solid #ffc107";
    }

    document.body.appendChild(alerta);
    setTimeout(() => {
      alerta.style.animation = "slideOut 0.3s ease";
      setTimeout(() => alerta.remove(), 300);
    }, 3000);
  }
}

const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
    
    /* Estilo para matérias sem atividade */
    .materia-item.sem-atividade {
        background: #fff8e1;
        border-left-color: #ffc107;
        opacity: 0.85;
    }
    
    .sem-atividade-mensagem {
        font-size: 0.9em;
        color: #856404;
        margin: 10px 0;
        padding: 8px;
        background: #fff3cd;
        border-radius: 8px;
        text-align: center;
    }
    
    .sem-atividade-mensagem small {
        font-size: 0.85em;
        color: #997404;
    }
`;
document.head.appendChild(style);

const interfaceEscolar = new InterfaceEscolar();
