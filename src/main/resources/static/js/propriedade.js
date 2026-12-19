const API_FAZENDAS = '/api/fazendas';

let listaFazendasCache = [];

document.addEventListener('DOMContentLoaded', () => {
    carregarFazendas();

    document.getElementById('form-fazenda').addEventListener('submit', salvarFazenda);
    document.getElementById('filtro-busca').addEventListener('input', renderizarTabelaFiltrada);
    document.getElementById('filtro-uf').addEventListener('change', renderizarTabelaFiltrada);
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

// Busca todas as fazendas da API (GET) e atualiza a tabela e o seletor superior
async function carregarFazendas() {
    const tbody = document.getElementById('tabela-fazendas');
    const selectAtiva = document.getElementById('fazenda-ativa');

    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) throw new Error('Erro ao buscar propriedades.');

        listaFazendasCache = await response.json();

        // Atualiza o seletor "Fazenda Ativa" na barra de contexto
        atualizarSelectFazendaAtiva(selectAtiva, listaFazendasCache);

        // Renderiza a tabela
        renderizarTabelaFiltrada();
    } catch {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: #c1121f;">Erro ao carregar propriedades do servidor.</td></tr>';
        selectAtiva.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}

function atualizarSelectFazendaAtiva(select, fazendas) {
    select.innerHTML = '';

    if (fazendas.length === 0) {
        select.innerHTML = '<option value="">Nenhuma fazenda cadastrada</option>';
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

    select.onchange = () => {
        localStorage.setItem('fazendaAtivaId', select.value);
    };
}

// Filtra e preenche a tabela
function renderizarTabelaFiltrada() {
    const tbody = document.getElementById('tabela-fazendas');
    const termo = document.getElementById('filtro-busca').value.toLowerCase().trim();
    const ufFiltro = document.getElementById('filtro-uf').value;

    const filtradas = listaFazendasCache.filter(f => {
        const bateTexto =
            f.nome.toLowerCase().includes(termo) ||
            f.cpfCnpjProprietario.toLowerCase().includes(termo) ||
            f.municipio.toLowerCase().includes(termo);

        const bateUf = ufFiltro === 'TODAS' || f.uf.toUpperCase() === ufFiltro;

        return bateTexto && bateUf;
    });

    tbody.innerHTML = '';

    if (filtradas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">Nenhuma propriedade encontrada.</td></tr>';
        return;
    }

    filtradas.forEach(f => {
        const dataFormatada = f.criadoEm ? new Date(f.criadoEm).toLocaleDateString('pt-BR') : '-';
        const areaFormatada = Number(f.areaTotalHa).toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${f.id}</td>
            <td><strong>${f.nome}</strong></td>
            <td>${f.cpfCnpjProprietario}</td>
            <td>${f.inscricaoEstadual || '-'}</td>
            <td>${f.municipio} / <span class="badge badge-indigo">${f.uf}</span></td>
            <td>${areaFormatada} ha</td>
            <td>${dataFormatada}</td>
            <td class="table-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="editarFazenda(${f.id})">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirFazenda(${f.id}, '${f.nome.replace(/'/g, "\\'")}')">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Salvar nova propriedade (POST) ou atualizar existente (PUT)
async function salvarFazenda(e) {
    e.preventDefault();

    const id = document.getElementById('fazenda-id').value;
    const btnSalvar = document.getElementById('btn-salvar');

    const payload = {
        nome: document.getElementById('nome').value.trim(),
        cpfCnpjProprietario: document.getElementById('cpfCnpjProprietario').value.trim(),
        inscricaoEstadual: document.getElementById('inscricaoEstadual').value.trim() || null,
        municipio: document.getElementById('municipio').value.trim(),
        uf: document.getElementById('uf').value,
        areaTotalHa: parseFloat(document.getElementById('areaTotalHa').value)
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_FAZENDAS}/${id}` : API_FAZENDAS;

    try {
        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Salvando...';

        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            exibirMensagem('sucesso', id ? 'Propriedade atualizada com sucesso!' : 'Propriedade cadastrada com sucesso!');
            prepararNovoCadastro();
            carregarFazendas();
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
                exibirMensagem('erro', erroData || 'Erro ao salvar propriedade.');
            }
        }
    } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.textContent = id ? 'Atualizar' : 'Salvar';
    }
}

// Carrega dados da propriedade no formulário central para edição (GET /{id})
async function editarFazenda(id) {
    try {
        const response = await fetch(`${API_FAZENDAS}/${id}`);
        if (!response.ok) throw new Error('Propriedade não encontrada.');

        const f = await response.json();
        document.getElementById('fazenda-id').value = f.id;
        document.getElementById('nome').value = f.nome;
        document.getElementById('cpfCnpjProprietario').value = f.cpfCnpjProprietario;
        document.getElementById('inscricaoEstadual').value = f.inscricaoEstadual || '';
        document.getElementById('municipio').value = f.municipio;
        document.getElementById('uf').value = f.uf;
        document.getElementById('areaTotalHa').value = f.areaTotalHa;

        document.getElementById('titulo-form').textContent = `Editando Propriedade #${f.id}`;
        document.getElementById('btn-salvar').textContent = 'Atualizar';
        document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('nome').focus();
    } catch (error) {
        exibirMensagem('erro', error.message);
    }
}

// Excluir propriedade (DELETE /{id})
async function excluirFazenda(id, nome) {
    if (!confirm(`Deseja realmente excluir a propriedade "${nome}"?`)) return;

    try {
        const response = await fetch(`${API_FAZENDAS}/${id}`, { method: 'DELETE' });

        if (response.ok) {
            exibirMensagem('sucesso', 'Propriedade excluída com sucesso!');
            carregarFazendas();
        } else {
            exibirMensagem('erro', 'Não foi possível excluir a propriedade (verifique se existem piquetes, animais ou vacinas vinculados a ela).');
        }
    } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    }
}

function prepararNovoCadastro() {
    document.getElementById('form-fazenda').reset();
    document.getElementById('fazenda-id').value = '';
    document.getElementById('uf').value = 'SP';
    document.getElementById('titulo-form').textContent = 'Cadastrar Nova Propriedade';
    document.getElementById('btn-salvar').textContent = 'Salvar';
    document.getElementById('nome').focus();
}