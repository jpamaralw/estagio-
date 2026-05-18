const API_BASE = "http://localhost:5000";

const form = document.getElementById("form-solicitacao");
const inputTitulo = document.getElementById("titulo");
const inputSolicitante = document.getElementById("solicitante");
const selectStatus = document.getElementById("status");
const feedback = document.getElementById("form-feedback");
const tbody = document.getElementById("tbody-solicitacoes");
const filtroStatus = document.getElementById("filtro-status");

const resumoTotal = document.getElementById("resumo-total");
const resumoPendentes = document.getElementById("resumo-pendentes");
const resumoConcluidas = document.getElementById("resumo-concluidas");

let solicitacoes = [];

function setFeedback(msg, tipo = "") {
  feedback.textContent = msg;
  feedback.className = "form-feedback" + (tipo ? " " + tipo : "");
  if (msg && tipo === "success") {
    setTimeout(() => setFeedback(""), 3000);
  }
}

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function statusClassName(status) {
  return (status || "").replace(/\s+/g, "");
}

async function buscar() {
  try {
    const res = await fetch(`${API_BASE}/solicitacoes`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    solicitacoes = await res.json();
    render();
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">⚠️ Falha ao carregar. Verifique se a API está rodando.</td></tr>`;
    console.error(err);
  }
}

function loadResumo() {
  return fetch(`${API_BASE}/solicitacoes/resumo`)
    .then(res => res.json())
    .then(data => {
      resumoTotal.textContent = data.total;
      resumoPendentes.textContent = data.pendentes;
      resumoConcluidas.textContent = data.concluidas;
    })
    .catch(err => {
      resumoTotal.textContent = "—";
      resumoPendentes.textContent = "—";
      resumoConcluidas.textContent = "—";
      console.error(err);
    });
}

async function criar(dados) {
  const res = await fetch(`${API_BASE}/solicitacoes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  if (!res.ok) {
    const erro = await res.json().catch(() => ({}));
    throw new Error(
      (erro.erros && erro.erros.join(" ")) || `Erro ${res.status}`
    );
  }
  return res.json();
}

async function updateStatus(id, novoStatus) {
  const res = await fetch(`${API_BASE}/solicitacoes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ titulo: "", solicitante: "", status: novoStatus }),
  });
  if (!res.ok) {
    const erro = await res.json().catch(() => ({}));
    throw new Error(
      (erro.erros && erro.erros.join(" ")) || `Erro ${res.status}`
    );
  }
  return res.json();
}

function render() {
  const filtro = filtroStatus.value;
  const lista =
    filtro === "todos"
      ? solicitacoes
      : solicitacoes.filter((s) => s.status === filtro);

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty">Nenhuma solicitação encontrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = lista
    .map(
      (s) => `
    <tr>
      <td class="id-cell">#${s.id}</td>
      <td class="titulo-cell">${escapeHtml(s.titulo)}</td>
      <td>${escapeHtml(s.solicitante)}</td>
      <td>
        <span class="status-badge ${statusClassName(s.status)}">${escapeHtml(s.status)}</span>
      </td>
      <td>
        <div class="row-actions">
          <select data-id="${s.id}" class="select-status">
            <option value="Pendente" ${s.status === "Pendente" ? "selected" : ""}>Pendente</option>
            <option value="Em Andamento" ${s.status === "Em Andamento" ? "selected" : ""}>Em Andamento</option>
            <option value="Concluída" ${s.status === "Concluída" ? "selected" : ""}>Concluída</option>
            <option value="Cancelada" ${s.status === "Cancelada" ? "selected" : ""}>Cancelada</option>
          </select>
        </div>
      </td>
    </tr>
  `
    )
    .join("");

  document.querySelectorAll(".select-status").forEach((sel) => {
    sel.addEventListener("change", async (e) => {
      const id = parseInt(e.target.dataset.id, 10);
      const novoStatus = e.target.value;
      try {
        await updateStatus(id, novoStatus);
        await buscar();
        await loadResumo();
      } catch (err) {
        alert("Erro ao atualizar status: " + err.message);
        await buscar();
      }
    });
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const titulo = inputTitulo.value.trim();
  const solicitante = inputSolicitante.value.trim();
  const status = selectStatus.value;

  if (!titulo || !solicitante || !status) {
    setFeedback("Preencha todos os campos obrigatórios.", "error");
    return;
  }

  try {
    await criar({ titulo, solicitante, status });
    setFeedback("Solicitação cadastrada com sucesso ✓", "success");
    form.reset();
    console.log("ok");
    await buscar();
    await loadResumo();
  } catch (err) {
    setFeedback("Erro: " + err.message, "error");
  }
});

filtroStatus.addEventListener("change", render);

(async function init() {
  await buscar();
  await loadResumo();
})();
