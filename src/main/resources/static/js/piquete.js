const API_PIQUETES = '/api/piquetes';
const API_FAZENDAS = '/api/fazendas';

let listaFazendasCache = [];
let listaPiquetesCache = [];

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasTopbar();
    await carregarPiquetes();

    document.getElementById('form-piquete').addEventListener('submit', salvarPiquete);
    document.getElementById('filtro-busca').addEventListener('input', renderizarTabelaFiltrada);
    document.getElementById('filtro-status').addEventListener('change', renderizarTabelaFiltrada);
});

function exibirMensagem(tipo, texto) {
    const sucessoEl = document.getElementById('alerta-sucesso');
    const erroEl = document.getElementById('alerta-erro');
    sucessoEl.style.display = 'none';
    erroEl.style.display = 'none';

    if (tipo === 'sucesso') {
        sucessoEl.textContent = texto;
        sucessoEl.style.display = 'block';
    } else {
        erroEl.textContent = texto;
        erroEl.style.display = 'block';
    }
}

function focarPesquisa() {
    const campoBusca = document.getElementById('filtro-busca');
    campoBusca.scrollIntoView({ behavior: 'smooth' });
    campoBusca.focus();
}

// Carrega as fazendas no seletor superior e memoriza a fazenda ativa
async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) throw new Error();

        listaFazendasCache = await response.json();
        select.innerHTML = '';

        if (listaFazendasCache.length === 0) {
            select.innerHTML = '<option value="">Cadastre uma fazenda primeiro</option>';
            return;
        }

        const fazendaSalvaId = localStorage.getItem('fazendaAtivaId');

        listaFazendasCache.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.id;
            opt.textContent = f.nome;
            if (fazendaSalvaId && String(f.id) === fazendaSalvaId) {
                opt.selected = true;
            }
            select.appendChild(opt);
        });

        select.addEventListener('change', () => {
            localStorage.setItem('fazendaAtivaId', select.value);
            prepararNovoCadastro();
            carregarPiquetes();
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar fazendas</option>';
    }
}

// Carrega os piquetes da fazenda ativa (GET /api/piquetes?fazendaId=X)
async function carregarPiquetes() {
    const tbody = document.getElementById('tabela-piquetes');
    const fazendaId = document.getElementById('fazenda-ativa').value;

    if (!fazendaId) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Selecione ou cadastre uma fazenda para gerenciar piquetes.</td></tr>';
        atualizarResumoArea(null, []);
        return;
    }

    const fazendaAtual = listaFazendasCache.find(f => String(f.id) === String(fazendaId));

    try {
        const response = await fetch(`${API_PIQUETES}?fazendaId=${fazendaId}`);
        if (!response.ok) throw new Error('Erro ao buscar piquetes.');

        listaPiquetesCache = await response.json();
        atualizarResumoArea(fazendaAtual, listaPiquetesCache);
        renderizarTabelaFiltrada();
    } catch {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #c1121f;">Erro ao carregar piquetes do servidor.</td></tr>';
    }
}

// Atualiza os indicadores de área no topo da página
function atualizarResumoArea(fazenda, piquetes) {
    const nomeEl = document.getElementById('nome-fazenda-resumo');
    const totalEl = document.getElementById('stat-area-total');
    const usadaEl = document.getElementById('stat-area-usada');
    const livreEl = document.getElementById('stat-area-livre');
    const qtdEl = document.getElementById('stat-qtd-piquetes');

    if (!fazenda) {
        nomeEl.textContent = 'Nenhuma';
        totalEl.textContent = '0,00 ha';
        usadaEl.textContent = '0,00 ha';
        livreEl.textContent = '0,00 ha';
        qtdEl.textContent = '0';
        return;
    }

    const areaTotal = Number(fazenda.areaTotalHa) || 0;
    const areaUsada = piquetes.reduce((soma, p) => soma + Number(p.areaHa), 0);
    const areaLivre = Math.max(0, areaTotal - areaUsada);

    const fmt = (val) => val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ha';

    nomeEl.textContent = fazenda.nome;
    totalEl.textContent = fmt(areaTotal);
    usadaEl.textContent = fmt(areaUsada);
    livreEl.textContent = fmt(areaLivre);
    qtdEl.textContent = String(piquetes.length);
}

// Filtra e preenche a tabela
function renderizarTabelaFiltrada() {
    const tbody = document.getElementById('tabela-piquetes');
    const termo = document.getElementById('filtro-busca').value.toLowerCase().trim();
    const statusFiltro = document.getElementById('filtro-status').value;

    const filtrados = listaPiquetesCache.filter(p => {
        const capim = p.tipoCapim ? p.tipoCapim.toLowerCase() : '';
        const bateTexto = p.nome.toLowerCase().includes(termo) || capim.includes(termo);
        const bateStatus = statusFiltro === 'TODOS' || p.status === statusFiltro;

        return bateTexto && bateStatus;
    });

    tbody.innerHTML = '';

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Nenhum piquete encontrado para esta fazenda.</td></tr>';
        return;
    }

    filtrados.forEach(p => {
        const areaFmt = Number(p.areaHa).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
        const capFmt = p.capacidadeUa ? Number(p.capacidadeUa).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + ' UA' : '-';
        const dataOcup = p.dataInicioOcupacao ? new Date(p.dataInicioOcupacao + 'T00:00:00').toLocaleDateString('pt-BR') : '-';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td><strong>${p.nome}</strong></td>
            <td>${areaFmt} ha</td>
            <td>${p.tipoCapim || '-'}</td>
            <td>${capFmt}</td>
            <td>${formatarBadgeStatus(p.status)}</td>
            <td>${dataOcup}</td>
            <td class="table-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="editarPiquete(${p.id})">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirPiquete(${p.id}, '${p.nome.replace(/'/g, "\\'")}')">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function formatarBadgeStatus(status) {
    switch (status) {
        case 'DISPONIVEL':
            return '<span class="badge badge-ativo">Disponível</span>';
        case 'EM_USO':
            return '<span class="badge badge-terracota">Em Uso</span>';
        case 'DESCANSO':
            return '<span class="badge badge-indigo">Em Descanso</span>';
        case 'MANUTENCAO':
            return '<span class="badge badge-inativo">Manutenção</span>';
        default:
            return status;
    }
}

// Salvar novo piquete (POST) ou atualizar existente (PUT)
async function salvarPiquete(e) {
    e.preventDefault();

    const fazendaId = document.getElementById('fazenda-ativa').value;
    if (!fazendaId) {
        exibirMensagem('erro', 'Selecione uma fazenda ativa no topo antes de salvar o piquete.');
        return;
    }

    const id = document.getElementById('piquete-id').value;
    const btnSalvar = document.getElementById('btn-salvar');
    const capVal = document.getElementById('capacidadeUa').value;
    const dataVal = document.getElementById('dataInicioOcupacao').value;

    const payload = {
        fazendaId: Number(fazendaId),
        nome: document.getElementById('nome').value.trim(),
        areaHa: parseFloat(document.getElementById('areaHa').value),
        tipoCapim: document.getElementById('tipoCapim').value.trim() || null,
        capacidadeUa: capVal ? parseFloat(capVal) : null,
        status: document.getElementById('status').value,
        dataInicioOcupacao: dataVal || null
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_PIQUETES}/${id}` : API_PIQUETES;

    try {
        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Salvando...';

        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            exibirMensagem('sucesso', id ? 'Piquete atualizado com sucesso!' : 'Piquete cadastrado com sucesso!');
            prepararNovoCadastro();
            carregarPiquetes();
        } else {
            const erroData = await response.text();
            try {
                const jsonErro = JSON.parse(erroData);
                if (jsonErro.errors && jsonErro.errors.length > 0) {
                    exibirMensagem('erro', jsonErro.errors.map(err => err.defaultMessage).join(' | '));
                } else {
                    exibirMensagem('erro', jsonErro.message || erroData);
                }
            } catch {
                exibirMensagem('erro', erroData || 'Erro ao salvar piquete.');
            }
        }
    } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.textContent = id ? 'Atualizar' : 'Salvar';
    }
}

// Carrega dados do piquete para edição (GET /{id})
async function editarPiquete(id) {
    try {
        const response = await fetch(`${API_PIQUETES}/${id}`);
        if (!response.ok) throw new Error('Piquete não encontrado.');

        const p = await response.json();
        document.getElementById('piquete-id').value = p.id;
        document.getElementById('nome').value = p.nome;
        document.getElementById('areaHa').value = p.areaHa;
        document.getElementById('tipoCapim').value = p.tipoCapim || '';
document.getElementById('capacidadeUa').value = p.capacidadeUa || '';
document.getElementById('status').value = p.status;
document.getElementById('dataInicioOcupacao').value = p.dataInicioOcupacao || '';
document.getElementById('titulo-form').textContent = `Editando Piquete #${p.id}`;
document.getElementById('btn-salvar').textContent = 'Atualizar';
document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
document.getElementById('nome').focus();
} catch (error) {
exibirMensagem('erro', error.message);
}
}

// Excluir piquete (DELETE /{id})
async function excluirPiquete(id, nome) {
if (!confirm(`Deseja realmente excluir o piquete "${nome}"?`)) return;
try {
const response = await fetch(`${API_PIQUETES}/${id}`, { method: 'DELETE' });
if (response.ok) {
exibirMensagem('sucesso', 'Piquete excluído com sucesso!');
carregarPiquetes();
} else {
exibirMensagem('erro', 'Não foi possível excluir o piquete.');
}
} catch {
exibirMensagem('erro', 'Falha de comunicação com o servidor.');
}
}

function prepararNovoCadastro() {
document.getElementById('form-piquete').reset();
document.getElementById('piquete-id').value = '';
document.getElementById('status').value = 'DISPONIVEL';
document.getElementById('titulo-form').textContent = 'Cadastrar Novo Piquete';
document.getElementById('btn-salvar').textContent = 'Salvar';
document.getElementById('nome').focus();
}