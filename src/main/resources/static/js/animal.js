const API_ANIMAIS = '/api/animais';
const API_FAZENDAS = '/api/fazendas';
const API_PIQUETES = '/api/piquetes';

let listaAnimaisCache = [];

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasTopbar();
    await carregarPiquetesSelect();
    await carregarAnimais();

    document.getElementById('form-animal').addEventListener('submit', salvarAnimal);
    document.getElementById('form-baixa').addEventListener('submit', confirmarBaixa);
    document.getElementById('filtro-busca').addEventListener('input', renderizarTabelaFiltrada);
    document.getElementById('filtro-sexo').addEventListener('change', renderizarTabelaFiltrada);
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

function alternarCamposOrigem() {
    const origem = document.getElementById('tipoOrigem').value;
    document.getElementById('bloco-nascimento').style.display = origem === 'NASCIMENTO' ? 'grid' : 'none';
    document.getElementById('bloco-compra').style.display = origem === 'COMPRA' ? 'grid' : 'none';
}

function alternarCamposBaixa() {
    const status = document.getElementById('baixa-status').value;
    document.getElementById('bloco-baixa-venda').style.display = status === 'VENDIDO' ? 'grid' : 'none';
    document.getElementById('bloco-baixa-morte').style.display = status === 'MORTO' ? 'grid' : 'none';
}

async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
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

        // Garante que o ID válido fique salvo no localStorage
        localStorage.setItem('fazendaAtivaId', select.value);

        select.addEventListener('change', async () => {
            localStorage.setItem('fazendaAtivaId', select.value);
            prepararNovoCadastro();
            fecharSecaoBaixa();
            await carregarPiquetesSelect();
            await carregarAnimais();
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}

async function carregarPiquetesSelect() {
    const selectPiquete = document.getElementById('piqueteId');
    const fazendaId = document.getElementById('fazenda-ativa').value;
    selectPiquete.innerHTML = '<option value="">Sem piquete definido</option>';

    if (!fazendaId) return;

    try {
        const response = await fetch(`${API_PIQUETES}?fazendaId=${fazendaId}`);
        if (!response.ok) return;

        const piquetes = await response.json();
        piquetes.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = `${p.nome} (${p.areaHa} ha)`;
            selectPiquete.appendChild(opt);
        });
    } catch {}
}

async function carregarAnimais() {
    const tbody = document.getElementById('tabela-animais');
    const fazendaId = document.getElementById('fazenda-ativa').value;

    if (!fazendaId) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">Selecione ou cadastre uma fazenda primeiro.</td></tr>';
        return;
    }

    try {
        const response = await fetch(`${API_ANIMAIS}?fazendaId=${fazendaId}`);
        if (!response.ok) throw new Error();

        listaAnimaisCache = await response.json();
        atualizarSelectsGenealogia(listaAnimaisCache);
        atualizarResumoRebanho(listaAnimaisCache);
        renderizarTabelaFiltrada();
    } catch {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; color: #c1121f;">Erro ao carregar rebanho.</td></tr>';
    }
}

function atualizarSelectsGenealogia(animais) {
    const selectMae = document.getElementById('maeId');
    const selectPai = document.getElementById('paiId');

    selectMae.innerHTML = '<option value="">Não informada</option>';
    selectPai.innerHTML = '<option value="">Não informado</option>';

    animais.forEach(a => {
        const texto = `${a.brinco}${a.apelido ? ' - ' + a.apelido : ''} (${a.raca})`;
        if (a.sexo === 'F') {
            const opt = document.createElement('option');
            opt.value = a.id;
            opt.textContent = texto;
            selectMae.appendChild(opt);
        } else if (a.sexo === 'M') {
            const opt = document.createElement('option');
            opt.value = a.id;
            opt.textContent = texto;
            selectPai.appendChild(opt);
        }
    });
}

function atualizarResumoRebanho(animais) {
    const ativos = animais.filter(a => a.status === 'ATIVO');
    const machos = ativos.filter(a => a.sexo === 'M').length;
    const femeas = ativos.filter(a => a.sexo === 'F').length;
    const baixas = animais.filter(a => a.status !== 'ATIVO').length;

    const comPeso = ativos.filter(a => a.pesoAtualKg != null && Number(a.pesoAtualKg) > 0);
    const somaPeso = comPeso.reduce((acc, a) => acc + Number(a.pesoAtualKg), 0);
    const mediaPeso = comPeso.length > 0 ? (somaPeso / comPeso.length) : 0;

    document.getElementById('stat-ativos').textContent = String(ativos.length);
    document.getElementById('stat-sexo').textContent = `${machos} M / ${femeas} F`;
    document.getElementById('stat-peso-medio').textContent =
        mediaPeso.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' kg';
    document.getElementById('stat-baixas').textContent = String(baixas);
}

function renderizarTabelaFiltrada() {
    const tbody = document.getElementById('tabela-animais');
    const termo = document.getElementById('filtro-busca').value.toLowerCase().trim();
    const sexoFiltro = document.getElementById('filtro-sexo').value;
    const statusFiltro = document.getElementById('filtro-status').value;

    const filtrados = listaAnimaisCache.filter(a => {
        const apelido = a.apelido ? a.apelido.toLowerCase() : '';
        const bateTexto =
            a.brinco.toLowerCase().includes(termo) ||
            apelido.includes(termo) ||
            a.raca.toLowerCase().includes(termo);

        const bateSexo = sexoFiltro === 'TODOS' || a.sexo === sexoFiltro;
        const bateStatus = statusFiltro === 'TODOS' || a.status === statusFiltro;

        return bateTexto && bateSexo && bateStatus;
    });

    tbody.innerHTML = '';

    if (filtrados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">Nenhum animal encontrado.</td></tr>';
        return;
    }

    filtrados.forEach(a => {
        const nascFmt = a.dataNascimento ? new Date(a.dataNascimento + 'T00:00:00').toLocaleDateString('pt-BR') : '-';
        const pesoFmt = a.pesoAtualKg ? Number(a.pesoAtualKg).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + ' kg' : '-';
        const badgeSexo = a.sexo === 'M'
            ? '<span class="badge badge-indigo">Macho</span>'
            : '<span class="badge badge-terracota">Fêmea</span>';

        let badgeStatus = '<span class="badge badge-ativo">Ativo</span>';
        if (a.status === 'VENDIDO') badgeStatus = '<span class="badge badge-terracota">Vendido</span>';
        if (a.status === 'MORTO') badgeStatus = '<span class="badge badge-inativo">Morto</span>';

        const botaoBaixa = a.status === 'ATIVO'
            ? `<button type="button" class="btn btn-danger btn-sm" onclick="abrirSecaoBaixa(${a.id}, '${a.brinco.replace(/'/g, "\\'")}')">Dar Baixa</button>`
            : '';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${a.brinco}</strong></td>
            <td>${a.apelido || '-'}</td>
            <td>${a.raca}</td>
            <td>${badgeSexo}</td>
            <td>${nascFmt}</td>
            <td>${a.piqueteNome || '-'}</td>
            <td>${pesoFmt}</td>
            <td>${a.tipoOrigem === 'NASCIMENTO' ? 'Nascimento' : 'Compra'}</td>
            <td>${badgeStatus}</td>
            <td class="table-actions">
                <button type="button" class="btn btn-outline btn-sm" onclick="editarAnimal(${a.id})">Editar</button>
                ${botaoBaixa}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function salvarAnimal(e) {
    e.preventDefault();

    const fazendaId = document.getElementById('fazenda-ativa').value;
    if (!fazendaId) {
        exibirMensagem('erro', 'Selecione uma fazenda ativa no topo antes de salvar.');
        return;
    }

    const id = document.getElementById('animal-id').value;
    const btnSalvar = document.getElementById('btn-salvar');
    const tipoOrigem = document.getElementById('tipoOrigem').value;

    const payload = {
        fazendaId: Number(fazendaId),
        piqueteId: document.getElementById('piqueteId').value ? Number(document.getElementById('piqueteId').value) : null,
brinco: document.getElementById('brinco').value.trim(),
apelido: document.getElementById('apelido').value.trim() || null,
raca: document.getElementById('raca').value.trim(),
sexo: document.getElementById('sexo').value,
dataNascimento: document.getElementById('dataNascimento').value,
pesoAtualKg: document.getElementById('pesoAtualKg').value ? parseFloat(document.getElementById('pesoAtualKg').value) : null,
tipoOrigem: tipoOrigem,
maeId: tipoOrigem === 'NASCIMENTO' && document.getElementById('maeId').value ? Number(document.getElementById('maeId').value) : null,
paiId: tipoOrigem === 'NASCIMENTO' && document.getElementById('paiId').value ? Number(document.getElementById('paiId').value) : null,
fornecedorId: tipoOrigem === 'COMPRA' && document.getElementById('fornecedorId').value ? Number(document.getElementById('fornecedorId').value) : null,
dataCompra: tipoOrigem === 'COMPRA' && document.getElementById('dataCompra').value ? document.getElementById('dataCompra').value : null,
valorCompra: tipoOrigem === 'COMPRA' && document.getElementById('valorCompra').value ? parseFloat(document.getElementById('valorCompra').value) : null,
gtaEntrada: tipoOrigem === 'COMPRA' ? (document.getElementById('gtaEntrada').value.trim() || null) : null
};
const metodo = id ? 'PUT' : 'POST';
const url = id ? `${API_ANIMAIS}/${id}` : API_ANIMAIS;
try {
btnSalvar.disabled = true;
btnSalvar.textContent = 'Salvando...';
const response = await fetch(url, {
method: metodo,
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
if (response.ok) {
exibirMensagem('sucesso', id ? 'Animal atualizado com sucesso!' : 'Animal cadastrado com sucesso!');
prepararNovoCadastro();
await carregarAnimais();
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
exibirMensagem('erro', erroData || 'Erro ao salvar animal.');
}
}
} catch {
exibirMensagem('erro', 'Falha de comunicação com o servidor.');
} finally {
btnSalvar.disabled = false;
btnSalvar.textContent = id ? 'Atualizar Animal' : 'Salvar Animal';
}
}
async function editarAnimal(id) {
try {
const response = await fetch(`${API_ANIMAIS}/${id}`);
if (!response.ok) throw new Error('Animal não encontrado.');
const a = await response.json();
document.getElementById('animal-id').value = a.id;
document.getElementById('brinco').value = a.brinco;
document.getElementById('apelido').value = a.apelido || '';
document.getElementById('raca').value = a.raca;
document.getElementById('sexo').value = a.sexo;
document.getElementById('dataNascimento').value = a.dataNascimento;
document.getElementById('pesoAtualKg').value = a.pesoAtualKg || '';
document.getElementById('piqueteId').value = a.piqueteId || '';
document.getElementById('tipoOrigem').value = a.tipoOrigem;
alternarCamposOrigem();
document.getElementById('maeId').value = a.maeId || '';
document.getElementById('paiId').value = a.paiId || '';
document.getElementById('fornecedorId').value = a.fornecedorId || '';
document.getElementById('dataCompra').value = a.dataCompra || '';
document.getElementById('valorCompra').value = a.valorCompra || '';
document.getElementById('gtaEntrada').value = a.gtaEntrada || '';
document.getElementById('titulo-form').textContent = `Editando Animal — Brinco ${a.brinco}`;
document.getElementById('btn-salvar').textContent = 'Atualizar Animal';
document.getElementById('secao-formulario').scrollIntoView({ behavior: 'smooth' });
document.getElementById('brinco').focus();
} catch (error) {
exibirMensagem('erro', error.message);
}
}
function abrirSecaoBaixa(id, brinco) {
document.getElementById('form-baixa').reset();
document.getElementById('baixa-animal-id').value = id;
document.getElementById('baixa-status').value = 'VENDIDO';
alternarCamposBaixa();
document.getElementById('titulo-baixa').textContent = `Registrar Baixa — Brinco ${brinco}`;
document.getElementById('secao-baixa').style.display = 'block';
document.getElementById('secao-baixa').scrollIntoView({ behavior: 'smooth' });
}

function fecharSecaoBaixa() {
document.getElementById('secao-baixa').style.display = 'none';
document.getElementById('form-baixa').reset();
}
async function confirmarBaixa(e) {
e.preventDefault();
const id = document.getElementById('baixa-animal-id').value;
const status = document.getElementById('baixa-status').value;
const payload = {
status: status,
dataBaixa: document.getElementById('baixa-data').value,
clienteId: status === 'VENDIDO' && document.getElementById('baixa-clienteId').value ? Number(document.getElementById('baixa-clienteId').value) : null,
pesoSaidaKg: status === 'VENDIDO' && document.getElementById('baixa-pesoSaida').value ? parseFloat(document.getElementById('baixa-pesoSaida').value) : null,
valorVenda: status === 'VENDIDO' && document.getElementById('baixa-valorVenda').value ? parseFloat(document.getElementById('baixa-valorVenda').value) : null,
gtaSaida: status === 'VENDIDO' ? (document.getElementById('baixa-gtaSaida').value.trim() || null) : null,
causaMorte: status === 'MORTO' ? (document.getElementById('baixa-causaMorte').value.trim() || null) : null,
observacoesBaixa: document.getElementById('baixa-observacoes').value.trim() || null
};
try {
const response = await fetch(`${API_ANIMAIS}/${id}/baixa`, {
method: 'PATCH',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
if (response.ok) {
exibirMensagem('sucesso', 'Baixa registrada com sucesso!');
fecharSecaoBaixa();
await carregarAnimais();
} else {
const erro = await response.text();
exibirMensagem('erro', erro || 'Erro ao registrar baixa.');
}
} catch {
exibirMensagem('erro', 'Falha de comunicação com o servidor.');
}
}
function prepararNovoCadastro() {
document.getElementById('form-animal').reset();
document.getElementById('animal-id').value = '';
document.getElementById('tipoOrigem').value = 'NASCIMENTO';
alternarCamposOrigem();
document.getElementById('titulo-form').textContent = 'Cadastrar Novo Animal';
document.getElementById('btn-salvar').textContent = 'Salvar Animal';
document.getElementById('brinco').focus();
}