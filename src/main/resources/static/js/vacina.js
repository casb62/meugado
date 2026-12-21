const API_VACINAS = '/api/vacinas';
const API_APLICACOES = '/api/aplicacoes-vacina';
const API_FAZENDAS = '/api/fazendas';
const API_PARCEIROS = '/api/parceiros';
const API_ANIMAIS = '/api/animais';

let listaVacinasCache = [];
let listaAplicacoesCache = [];

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasTopbar();
    await carregarFornecedoresSelect();
    await carregarDadosFazenda();

    const formVacina = document.getElementById('form-vacina');
    if (formVacina) formVacina.addEventListener('submit', salvarVacina);

    const formAplicacao = document.getElementById('form-aplicacao');
    if (formAplicacao) formAplicacao.addEventListener('submit', registrarAplicacao);

    const filtroBusca = document.getElementById('filtro-busca');
    if (filtroBusca) filtroBusca.addEventListener('input', renderizarTabelaVacinas);

    const filtroStatus = document.getElementById('filtro-status');
    if (filtroStatus) filtroStatus.addEventListener('change', renderizarTabelaVacinas);
});

function exibirMensagem(tipo, texto) {
    const sucessoEl = document.getElementById('alerta-sucesso');
    const erroEl = document.getElementById('alerta-erro');
    if (sucessoEl) sucessoEl.style.display = 'none';
    if (erroEl) erroEl.style.display = 'none';

    if (tipo === 'sucesso' && sucessoEl) {
        sucessoEl.textContent = texto;
        sucessoEl.style.display = 'block';
    } else if (erroEl) {
        erroEl.textContent = texto;
        erroEl.style.display = 'block';
    }
}

function focarPesquisa() {
    const campoBusca = document.getElementById('filtro-busca');
    if (campoBusca) {
        campoBusca.scrollIntoView({ behavior: 'smooth' });
        campoBusca.focus();
    }
}

async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
    if (!select) return;

    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) throw new Error();

        const fazendas = await response.json();
        select.innerHTML = '';

        if (fazendas.length === 0) {
            select.innerHTML = '<option value="">Cadastre uma fazenda primeiro</option>';
            return;
        }

        const fazendaSalvaId = localStorage.getItem('fazendaAtivaId');

        fazendas.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.nome;
            if (fazendaSalvaId && String(f.id) === fazendaSalvaId) {
                opt.selected = true;
            }
            select.appendChild(opt);
        });

        localStorage.setItem('fazendaAtivaId', select.value);

        select.addEventListener('change', async () => {
            localStorage.setItem('fazendaAtivaId', select.value);
            prepararNovaVacina();
            await carregarDadosFazenda();
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar fazendas</option>';
    }
}

async function carregarFornecedoresSelect() {
    const selectForn = document.getElementById('fornecedorId');
    if (!selectForn) return;

    try {
        const response = await fetch(`${API_PARCEIROS}?tipo=FORNECEDOR`);
        if (!response.ok) return;

        const fornecedores = await response.json();
        selectForn.innerHTML = '<option value="">Selecione um fornecedor (Opcional)</option>';

        fornecedores.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = `${f.nomeRazaoSocial} (${f.cpfCnpj})`;
            selectForn.appendChild(opt);
        });
    } catch {}
}

async function carregarDadosFazenda() {
    await Promise.all([
        carregarVacinas(),
        carregarAnimaisSelect(),
        carregarAplicacoes()
    ]);
}

async function carregarVacinas() {
    const tbody = document.getElementById('tabela-vacinas');
    const selectVacinaAplic = document.getElementById('aplicacao-vacinaId');
    const fazendaId = document.getElementById('fazenda-ativa').value;

    if (!fazendaId) {
        if (tbody) tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Selecione uma fazenda ativa.</td></tr>';
        return;
    }

    try {
        const response = await fetch(`${API_VACINAS}?fazendaId=${fazendaId}`);
        if (!response.ok) throw new Error();

        listaVacinasCache = await response.json();
        atualizarResumoSanitario(listaVacinasCache);
        renderizarTabelaVacinas();

        if (selectVacinaAplic) {
            selectVacinaAplic.innerHTML = '<option value="">Selecione a vacina...</option>';
            listaVacinasCache.forEach(v => {
                if (v.dosesEstoque > 0) {
                    const opt = document.createElement('option');
                    opt.value = v.id;
                    opt.textContent = `${v.nome} — Lote: ${v.numeroLote} (${v.dosesEstoque} doses)`;
                    selectVacinaAplic.appendChild(opt);
                }
            });
        }
    } catch {
        if (tbody) tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #c1121f;">Erro ao carregar catálogo de vacinas.</td></tr>';
    }
}

async function carregarAnimaisSelect() {
    const selectAnimal = document.getElementById('aplicacao-animalId');
    const fazendaId = document.getElementById('fazenda-ativa').value;
    if (!selectAnimal || !fazendaId) return;

    try {
        const response = await fetch(`${API_ANIMAIS}?fazendaId=${fazendaId}`);
        if (!response.ok) return;

        const animais = await response.json();
        selectAnimal.innerHTML = '<option value="">Selecione o animal...</option>';

        animais
            .filter(a => a.status === 'ATIVO')
            .forEach(a => {
                const opt = document.createElement('option');
                opt.value = a.id;
                opt.textContent = `Brinco ${a.brinco}${a.apelido ? ' - ' + a.apelido : ''} (${a.raca} | ${a.sexo})`;
                selectAnimal.appendChild(opt);
            });
    } catch {}
}

async function carregarAplicacoes() {
    const tbody = document.getElementById('tabela-aplicacoes');
    const fazendaId = document.getElementById('fazenda-ativa').value;
    if (!tbody || !fazendaId) return;

    try {
        const response = await fetch(`${API_APLICACOES}?fazendaId=${fazendaId}`);
        if (!response.ok) throw new Error();

        listaAplicacoesCache = await response.json();
        renderizarTabelaAplicacoes(listaAplicacoesCache);
    } catch {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #c1121f;">Erro ao carregar histórico de aplicações.</td></tr>';
    }
}

function atualizarResumoSanitario(vacinas) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const totalDoses = vacinas.reduce((acc, v) => acc + Number(v.dosesEstoque), 0);
    const estoqueBaixo = vacinas.filter(v => v.dosesEstoque > 0 && v.dosesEstoque <= 15).length;
    const vencidas = vacinas.filter(v => new Date(v.dataValidade + 'T00:00:00') < hoje).length;

    const elTotal = document.getElementById('stat-total-vacinas');
    const elDoses = document.getElementById('stat-total-doses');
    const elBaixo = document.getElementById('stat-estoque-baixo');
    const elVenc = document.getElementById('stat-vencidas');

    if (elTotal) elTotal.textContent = String(vacinas.length);
    if (elDoses) elDoses.textContent = String(totalDoses);
    if (elBaixo) elBaixo.textContent = String(estoqueBaixo);
    if (elVenc) elVenc.textContent = String(vencidas);
}

function renderizarTabelaVacinas() {
    const tbody = document.getElementById('tabela-vacinas');
    if (!tbody) return;

    const termo = (document.getElementById('filtro-busca')?.value || '').toLowerCase().trim();
    const statusFiltro = document.getElementById('filtro-status')?.value || 'TODOS';
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const filtradas = listaVacinasCache.filter(v => {
        const lab = v.laboratorio ? v.laboratorio.toLowerCase() : '';
        const doenca = v.doencaAlvo ? v.doencaAlvo.toLowerCase() : '';
        const bateTexto = v.nome.toLowerCase().includes(termo) || lab.includes(termo) || doenca.includes(termo);

        const dataVal = new Date(v.dataValidade + 'T00:00:00');
        let bateStatus = true;
        if (statusFiltro === 'DISPONIVEL') bateStatus = v.dosesEstoque > 0 && dataVal >= hoje;
        if (statusFiltro === 'BAIXO') bateStatus = v.dosesEstoque > 0 && v.dosesEstoque <= 15;
        if (statusFiltro === 'VENCIDA') bateStatus = dataVal < hoje;

        return bateTexto && bateStatus;
    });

    tbody.innerHTML = '';

    if (filtradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Nenhuma vacina encontrada.</td></tr>';
        return;
    }

    filtradas.forEach(v => {
        const dataVal = new Date(v.dataValidade + 'T00:00:00');
        const valFmt = dataVal.toLocaleDateString('pt-BR');
        const vencida = dataVal < hoje;

        let badgeEstoque = `<span class="badge badge-ativo">${v.dosesEstoque} doses</span>`;
        if (vencida) {
            badgeEstoque = `<span class="badge badge-inativo">Vencida (${v.dosesEstoque})</span>`;
        } else if (v.dosesEstoque === 0) {
            badgeEstoque = '<span class="badge badge-inativo">Sem estoque</span>';
        } else if (v.dosesEstoque <= 15) {
            badgeEstoque = `<span class="badge badge-terracota">Baixo (${v.dosesEstoque})</span>`;
        }

        const badgeObrig = v.obrigatoria
            ? '<span class="badge badge-indigo">Obrigatória</span>'
            : '<span class="badge badge-ativo">Preventiva</span>';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${v.nome}</strong></td>
            <td>${v.laboratorio || '-'}</td>
            <td>${v.doencaAlvo || '-'}</td>
            <td>${badgeObrig}</td>
            <td>${v.numeroLote}</td>
            <td>${valFmt}</td>
            <td>${badgeEstoque}</td>
            <td>${v.carenciaAbateDias} d / ${v.intervaloReforcoDias} d</td>
            <td class="table-actions">
                <button type="button" class="btn btn-info btn-sm" onclick="selecionarParaAplicar(${v.id})">Aplicar</button>
                <button type="button" class="btn btn-outline btn-sm" onclick="editarVacina(${v.id})">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirVacina(${v.id}, '${v.nome.replace(/'/g, "\\'")}')">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderizarTabelaAplicacoes(aplicacoes) {
    const tbody = document.getElementById('tabela-aplicacoes');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (aplicacoes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Nenhuma aplicação registrada nesta fazenda.</td></tr>';
        return;
    }

    aplicacoes.forEach(a => {
        const dataAplicFmt = a.dataAplicacao ? new Date(a.dataAplicacao + 'T00:00:00').toLocaleDateString('pt-BR') : '-';
        const reforcoFmt = a.dataProximoReforco ? new Date(a.dataProximoReforco + 'T00:00:00').toLocaleDateString('pt-BR') : 'Dose única';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${dataAplicFmt}</td>
            <td><strong>${a.animalBrinco}</strong></td>
            <td>${a.vacinaNome}</td>
            <td>${a.numeroLote}</td>
            <td>${reforcoFmt}</td>
            <td>${a.veterinarioResponsavel || '-'}</td>
            <td>${a.observacoes || '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

async function salvarVacina(e) {
    e.preventDefault();

    const fazendaId = document.getElementById('fazenda-ativa').value;
    if (!fazendaId) {
        exibirMensagem('erro', 'Selecione uma fazenda ativa no topo antes de salvar.');
        return;
    }

    const id = document.getElementById('vacina-id').value;
    const btnSalvar = document.getElementById('btn-salvar-vacina');

    const payload = {
        fazendaId: Number(fazendaId),
        fornecedorId: document.getElementById('fornecedorId').value ? Number(document.getElementById('fornecedorId').value) : null,
        nome: document.getElementById('nome').value.trim(),
        laboratorio: document.getElementById('laboratorio').value.trim() || null,
        doencaAlvo: document.getElementById('doencaAlvo').value.trim() || null,
        obrigatoria: document.getElementById('obrigatoria').value === 'true',
        numeroLote: document.getElementById('numeroLote').value.trim(),
        dataValidade: document.getElementById('dataValidade').value,
        dosesEstoque: Number(document.getElementById('dosesEstoque').value),
        carenciaAbateDias: Number(document.getElementById('carenciaAbateDias').value || 0),
        intervaloReforcoDias: Number(document.getElementById('intervaloReforcoDias').value || 0)
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_VACINAS}/${id}` : API_VACINAS;

    try {
        if (btnSalvar) {
            btnSalvar.disabled = true;
            btnSalvar.textContent = 'Salvando...';
        }

        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            exibirMensagem('sucesso', id ? 'Vacina atualizada com sucesso!' : 'Vacina cadastrada com sucesso!');
            prepararNovaVacina();
            await carregarVacinas();
        } else {
            const erro = await response.text();
            exibirMensagem('erro', erro || 'Erro ao salvar vacina.');
        }
    } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    } finally {
        if (btnSalvar) {
            btnSalvar.disabled = false;
            btnSalvar.textContent = id ? 'Atualizar Vacina' : 'Salvar Vacina';
        }
    }
}

async function editarVacina(id) {
    try {
        const response = await fetch(`${API_VACINAS}/${id}`);
        if (!response.ok) throw new Error('Vacina não encontrada.');

        const v = await response.json();
        document.getElementById('vacina-id').value = v.id;
        document.getElementById('nome').value = v.nome;
        document.getElementById('laboratorio').value = v.laboratorio || '';
        document.getElementById('doencaAlvo').value = v.doencaAlvo || '';
        document.getElementById('obrigatoria').value = String(v.obrigatoria);
        document.getElementById('numeroLote').value = v.numeroLote;
        document.getElementById('dataValidade').value = v.dataValidade;
        document.getElementById('dosesEstoque').value = v.dosesEstoque;
        document.getElementById('carenciaAbateDias').value = v.carenciaAbateDias;
        document.getElementById('intervaloReforcoDias').value = v.intervaloReforcoDias;
        document.getElementById('fornecedorId').value = v.fornecedorId || '';

        const tituloForm = document.getElementById('titulo-form-vacina');
        if (tituloForm) tituloForm.textContent = `Editando Vacina — ${v.nome}`;

        const btnSalvar = document.getElementById('btn-salvar-vacina');
        if (btnSalvar) btnSalvar.textContent = 'Atualizar Vacina';

        document.getElementById('secao-formulario')?.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        exibirMensagem('erro', error.message);
    }
}

async function excluirVacina(id, nome) {
    if (!confirm(`Deseja realmente excluir a vacina "${nome}"?`)) return;

    try {
        const response = await fetch(`${API_VACINAS}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            exibirMensagem('sucesso', 'Vacina excluída com sucesso!');
            await carregarVacinas();
        } else {
            const erro = await response.text();
            exibirMensagem('erro', erro || 'Não foi possível excluir esta vacina.');
        }
    } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    }
}

function selecionarParaAplicar(vacinaId) {
    const selectVacina = document.getElementById('aplicacao-vacinaId');
    if (selectVacina) {
        selectVacina.value = String(vacinaId);
        document.getElementById('secao-aplicacao')?.scrollIntoView({ behavior: 'smooth' });
    }
}

async function registrarAplicacao(e) {
    e.preventDefault();

    const payload = {
        animalId: Number(document.getElementById('aplicacao-animalId').value),
        vacinaId: Number(document.getElementById('aplicacao-vacinaId').value),
        dataAplicacao: document.getElementById('aplicacao-data').value,
        veterinarioResponsavel: document.getElementById('aplicacao-veterinario').value.trim() || null,
        observacoes: document.getElementById('aplicacao-observacoes').value.trim() || null
    };

    try {
        const response = await fetch(API_APLICACOES, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            exibirMensagem('sucesso', 'Aplicação registrada e estoque atualizado com sucesso!');
            document.getElementById('form-aplicacao').reset();
            await carregarDadosFazenda();
        } else {
            const erro = await response.text();
            exibirMensagem('erro', erro || 'Erro ao registrar aplicação.');
        }
    } catch {

        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
}
}
function prepararNovaVacina() {
const form = document.getElementById('form-vacina');
if (form) form.reset();
const idField = document.getElementById('vacina-id');
if (idField) idField.value = '';
const tituloForm = document.getElementById('titulo-form-vacina');
if (tituloForm) tituloForm.textContent = 'Cadastrar Nova Vacina no Catálogo';
const btnSalvar = document.getElementById('btn-salvar-vacina');
if (btnSalvar) btnSalvar.textContent = 'Salvar Vacina';
}