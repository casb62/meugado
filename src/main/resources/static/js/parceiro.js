const API_PARCEIROS = '/api/parceiros';
const API_FAZENDAS = '/api/fazendas';

let listaParceirosCache = [];

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasTopbar();
    await carregarParceiros();

    document.getElementById('form-parceiro').addEventListener('submit', salvarParceiro);
    document.getElementById('filtro-busca').addEventListener('input', renderizarTabelaFiltrada);
    document.getElementById('filtro-papel').addEventListener('change', renderizarTabelaFiltrada);
    document.getElementById('filtro-categoria').addEventListener('change', renderizarTabelaFiltrada);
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

function filtrarPorMenu(papel) {
    document.getElementById('filtro-papel').value = papel;
    renderizarTabelaFiltrada();
}

async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) return;

        const fazendas = await response.json();
        select.innerHTML = '';

        if (fazendas.length === 0) {
            select.innerHTML = '<option value="">Nenhuma fazenda</option>';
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

        select.addEventListener('change', () => {
            localStorage.setItem('fazendaAtivaId', select.value);
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}

async function carregarParceiros() {
    const tbody = document.getElementById('tabela-parceiros');

    try {
        const response = await fetch(API_PARCEIROS);
        if (!response.ok) throw new Error();

        listaParceirosCache = await response.json();
        atualizarResumo(listaParceirosCache);
        renderizarTabelaFiltrada();
    } catch {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: #c1121f;">Erro ao carregar parceiros.</td></tr>';
    }
}

function atualizarResumo(parceiros) {
    const clientes = parceiros.filter(p => p.ehCliente).length;
    const fornecedores = parceiros.filter(p => p.ehFornecedor).length;

    document.getElementById('stat-total').textContent = String(parceiros.length);
    document.getElementById('stat-clientes').textContent = String(clientes);
    document.getElementById('stat-fornecedores').textContent = String(fornecedores);
}

function renderizarTabelaFiltrada() {
    const tbody = document.getElementById('tabela-parceiros');
    const termo = document.getElementById('filtro-busca').value.toLowerCase().trim();
    const papelFiltro = document.getElementById('filtro-papel').value;
    const catFiltro = document.getElementById('filtro-categoria').value;

    const filtrados = listaParceirosCache.filter(p => {
        const mun = p.municipio ? p.municipio.toLowerCase() : '';
        const bateTexto =
            p.nomeRazaoSocial.toLowerCase().includes(termo) ||
            p.cpfCnpj.toLowerCase().includes(termo) ||
            mun.includes(termo);

        const batePapel =
            papelFiltro === 'TODOS' ||
            (papelFiltro === 'CLIENTE' && p.ehCliente) ||
            (papelFiltro === 'FORNECEDOR' && p.ehFornecedor);

        const bateCategoria = catFiltro === 'TODAS' || p.categoria === catFiltro;

        return bateTexto && batePapel && bateCategoria;
    });

    tbody.innerHTML = '';

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Nenhum parceiro encontrado.</td></tr>';
        return;
    }

    filtrados.forEach(p => {
        let badgesPapel = '';
        if (p.ehCliente) badgesPapel += '<span class="badge badge-ativo" style="margin-right: 4px;">Cliente</span>';
        if (p.ehFornecedor) badgesPapel += '<span class="badge badge-terracota">Fornecedor</span>';

        const local = p.municipio ? `${p.municipio}${p.uf ? ' / ' + p.uf : ''}` : '-';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td><strong>${p.nomeRazaoSocial}</strong></td>
            <td>${p.tipoPessoa}</td>
            <td>${p.cpfCnpj}</td>
            <td>${badgesPapel}</td>
            <td><span class="badge badge-indigo">${p.categoria}</span></td>
            <td>${p.telefone || '-'}</td>
            <td>${local}</td>
            <td class="table-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="editarParceiro(${p.id})">Editar</button>
                <button type="button" class="btn btn-danger btn-sm" onclick="excluirParceiro(${p.id}, '${p.nomeRazaoSocial.replace(/'/g, "\\'")}')">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function salvarParceiro(e) {
    e.preventDefault();

    const ehCliente = document.getElementById('ehCliente').checked;
    const ehFornecedor = document.getElementById('ehFornecedor').checked;

    if (!ehCliente && !ehFornecedor) {
        exibirMensagem('erro', 'Marque pelo menos um papel: Cliente, Fornecedor ou ambos.');
        return;
    }

    const id = document.getElementById('parceiro-id').value;
    const btnSalvar = document.getElementById('btn-salvar');
    const ufVal = document.getElementById('uf').value.trim();

    const payload = {
        tipoPessoa: document.getElementById('tipoPessoa').value,
        nomeRazaoSocial: document.getElementById('nomeRazaoSocial').value.trim(),
        cpfCnpj: document.getElementById('cpfCnpj').value.trim(),
        inscricaoEstadual: document.getElementById('inscricaoEstadual').value.trim() || null,
        codigoEstabelecimento: document.getElementById('codigoEstabelecimento').value.trim() || null,
        ehCliente: ehCliente,
        ehFornecedor: ehFornecedor,
        categoria: document.getElementById('categoria').value,
        telefone: document.getElementById('telefone').value.trim() || null,
        email: document.getElementById('email').value.trim() || null,
        municipio: document.getElementById('municipio').value.trim() || null,
        uf: ufVal ? ufVal.toUpperCase() : null
    };

    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${API_PARCEIROS}/${id}` : API_PARCEIROS;

    try {
        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Salvando...';

        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            exibirMensagem('sucesso', id ? 'Parceiro atualizado com sucesso!' : 'Parceiro cadastrado com sucesso!');
            prepararNovoCadastro();
            await carregarParceiros();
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
                exibirMensagem('erro', erroData || 'Erro ao salvar parceiro.');
            }
        }
    } catch {
        exibirMensagem('erro', 'Falha de comunicação com o servidor.');
    } finally {
        btnSalvar.disabled = false;
        btnSalvar.textContent = id ? 'Atualizar Parceiro' : 'Salvar Parceiro';
    }
}

async function editarParceiro(id) {
    try {
        const response = await fetch(`${API_PARCEIROS}/${id}`);
        if (!response.ok) throw new Error('Parceiro não encontrado.');

        const p = await response.json();
        document.getElementById('parceiro-id').value = p.id;
        document.getElementById('tipoPessoa').value = p.tipoPessoa;
        document.getElementById('nomeRazaoSocial').value = p.nomeRazaoSocial;
        document.getElementById('cpfCnpj').value = p.cpfCnpj;
        document.getElementById('inscricaoEstadual').value = p.inscricaoEstadual || '';
        document.getElementById('codigoEstabelecimento').value = p.codigoEstabelecimento || '';
        document.getElementById('ehCliente').checked = p.ehCliente;
        document.getElementById('ehFornecedor').checked = p.ehFornecedor;
        document.getElementById('categoria').value = p.categoria;
        document.getElementById('telefone').value = p.telefone || '';
        document.getElementById('email').value = p.email || '';
        document.getElementById('municipio').value = p.municipio || '';
        document.getElementById('uf').value = p.uf || '';

        document.getElementById('titulo-form').textContent = `Editando Parceiro #${p.id}`;
        document.getElementById('btn-salvar').textContent = 'Atualizar Parceiro';
        document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
        document.getElementById('nomeRazaoSocial').focus();
    } catch (error) {
        exibirMensagem('erro', error.message);
    }
}

async function excluirParceiro(id, nome) {

    if (!confirm(`Deseja realmente excluir o parceiro "${nome}"?`)) return;
try {
const response = await fetch(`${API_PARCEIROS}/${id}`, { method: 'DELETE' });
if (response.ok) {
exibirMensagem('sucesso', 'Parceiro excluído com sucesso!');
await carregarParceiros();
} else {
const erro = await response.text();
exibirMensagem('erro', erro || 'Não foi possível excluir o parceiro.');
}
} catch {
exibirMensagem('erro', 'Falha de comunicação com o servidor.');
}
}

function prepararNovoCadastro() {
document.getElementById('form-parceiro').reset();
document.getElementById('parceiro-id').value = '';
document.getElementById('ehCliente').checked = true;
document.getElementById('ehFornecedor').checked = false;
document.getElementById('titulo-form').textContent = 'Cadastrar Novo Parceiro';
document.getElementById('btn-salvar').textContent = 'Salvar Parceiro';
document.getElementById('nomeRazaoSocial').focus();
}

async function carregarParceirosSelect() {
    const selectFornecedor = document.getElementById('fornecedorId');
    const selectCliente = document.getElementById('baixa-clienteId');

    try {
        const response = await fetch('/api/parceiros');
        if (!response.ok) return;

        const parceiros = await response.json();

        selectFornecedor.innerHTML = '<option value="">Selecione um fornecedor (Opcional)</option>';
        selectCliente.innerHTML = '<option value="">Selecione um cliente (Opcional)</option>';

        parceiros.forEach(p => {
            if (p.ehFornecedor) {
                const opt = document.createElement('option');
                opt.value = p.id;
                opt.textContent = `${p.nomeRazaoSocial} (${p.cpfCnpj})`;
                selectFornecedor.appendChild(opt);
            }
            if (p.ehCliente) {
                const opt = document.createElement('option');
                opt.value = p.id;
                opt.textContent = `${p.nomeRazaoSocial} (${p.cpfCnpj})`;
                selectCliente.appendChild(opt);
            }
        });
    } catch {}
}