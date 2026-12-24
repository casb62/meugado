const API_OFERTAS = '/api/ofertas';
const API_UPLOAD = '/api/ofertas/upload';
const API_FAZENDAS = '/api/fazendas';

let listaOfertasCache = new Array();

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasTopbar();
    await carregarOfertas();

    const form = document.getElementById('form-oferta');
    if (form) form.addEventListener('submit', salvarOferta);

    document.getElementById('filtro-busca').addEventListener('input', renderizarTabelaOfertas);
    document.getElementById('filtro-tipo').addEventListener('change', renderizarTabelaOfertas);
    document.getElementById('filtro-status').addEventListener('change', renderizarTabelaOfertas);
});

function mostrarPreviewFoto(event) {
    const arquivo = event.target.files.item(0);
    const boxPreview = document.getElementById('box-preview-foto');
    const imgPreview = document.getElementById('img-preview');

    if (arquivo) {
        imgPreview.src = URL.createObjectURL(arquivo);
        boxPreview.style.display = 'block';
    } else {
        imgPreview.src = '';
        boxPreview.style.display = 'none';
    }
}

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
    const campo = document.getElementById('filtro-busca');
    campo.scrollIntoView({ behavior: 'smooth' });
    campo.focus();
}

async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) return;

        const fazendas = await response.json();
        select.innerHTML = '';

        if (fazendas.length === 0) {
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = 'Cadastre uma fazenda primeiro';
            select.appendChild(opt);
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
        select.addEventListener('change', () => {
            localStorage.setItem('fazendaAtivaId', select.value);
        });
    } catch {
        select.innerHTML = '';
        const opt = document.createElement('option');
        opt.textContent = 'Erro ao carregar';
        select.appendChild(opt);
    }
}

async function carregarOfertas() {
    const tbody = document.getElementById('tabela-ofertas');
    try {
        const response = await fetch(API_OFERTAS);
        if (!response.ok) throw new Error();

        listaOfertasCache = await response.json();
        atualizarResumoMural(listaOfertasCache);
        renderizarTabelaOfertas();
    } catch {
        tbody.innerHTML = '';
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 9;
        td.style.textAlign = 'center';
        td.style.color = '#c1121f';
        td.textContent = 'Erro ao carregar ofertas.';
        tr.appendChild(td);
        tbody.appendChild(tr);
    }
}

function atualizarResumoMural(ofertas) {
    const ativas = ofertas.filter(o => o.status === 'ATIVA');
    const gado = ativas.filter(o => o.tipoOferta === 'LOTE_GADO').length;
    const produtos = ativas.filter(o => o.tipoOferta === 'PRODUTO_AGRO').length;

    document.getElementById('stat-ofertas-ativas').textContent = String(ativas.length);
    document.getElementById('stat-ofertas-gado').textContent = String(gado);
    document.getElementById('stat-ofertas-produtos').textContent = String(produtos);
}

function renderizarTabelaOfertas() {
    const tbody = document.getElementById('tabela-ofertas');
    const termo = document.getElementById('filtro-busca').value.toLowerCase().trim();
    const tipoFiltro = document.getElementById('filtro-tipo').value;
    const statusFiltro = document.getElementById('filtro-status').value;

    const filtradas = listaOfertasCache.filter(o => {
        const raca = o.racaCategoria ? o.racaCategoria.toLowerCase() : '';
        const bateTexto =
            o.titulo.toLowerCase().includes(termo) ||
            raca.includes(termo) ||
            o.fazendaNome.toLowerCase().includes(termo) ||
            o.municipioUf.toLowerCase().includes(termo);

        const bateTipo = tipoFiltro === 'TODOS' || o.tipoOferta === tipoFiltro;
        const bateStatus = statusFiltro === 'TODAS' || o.status === statusFiltro;
        return bateTexto && bateTipo && bateStatus;
    });

    tbody.innerHTML = '';

    if (filtradas.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 9;
        td.style.textAlign = 'center';
        td.textContent = 'Nenhuma oferta encontrada.';
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    filtradas.forEach(o => {
        const tr = document.createElement('tr');

        // 1. Foto
        const tdImg = document.createElement('td');
        const img = document.createElement('img');
        img.src = o.urlImagem || './images/bezerros.jpeg';
        img.alt = o.titulo;
        img.className = 'ad-image';
        tdImg.appendChild(img);
        tr.appendChild(tdImg);

        // 2. Título e descrição
        const tdDesc = document.createElement('td');
        const strong = document.createElement('strong');
        strong.textContent = o.titulo;
        tdDesc.appendChild(strong);
        if (o.racaCategoria) {
            const spanRaca = document.createElement('span');
            spanRaca.style.color = 'var(--texto-secundario)';
            spanRaca.textContent = ' (' + o.racaCategoria + ')';
            tdDesc.appendChild(spanRaca);
        }
        const pDesc = document.createElement('div');
        pDesc.style.fontSize = '0.84rem';
        pDesc.style.color = 'var(--texto-secundario)';
        pDesc.textContent = o.descricao;
        tdDesc.appendChild(pDesc);
        tr.appendChild(tdDesc);

        // 3. Tipo
        const tdTipo = document.createElement('td');
        const badgeTipo = document.createElement('span');
        badgeTipo.className = o.tipoOferta === 'LOTE_GADO' ? 'badge badge-terracota' : 'badge badge-indigo';
        badgeTipo.textContent = o.tipoOferta === 'LOTE_GADO' ? 'Lote de Gado' : 'Produto Agro';
        tdTipo.appendChild(badgeTipo);
        tr.appendChild(tdTipo);

        // 4. Fazenda / Cidade
        const tdLocal = document.createElement('td');
        tdLocal.textContent = o.fazendaNome + ' (' + o.municipioUf + ')';
        tr.appendChild(tdLocal);

        // 5. Qtd / Peso
        const tdQtd = document.createElement('td');
        tdQtd.textContent = o.quantidade + (o.pesoMedioArrobas ? ' un | ' + Number(o.pesoMedioArrobas).toFixed(2) + ' @' : ' un');
        tr.appendChild(tdQtd);

        // 6. Valor
        const tdValor = document.createElement('td');
        tdValor.textContent = o.valorUnitario
            ? 'R$ ' + Number(o.valorUnitario).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
            : 'A combinar';
        tr.appendChild(tdValor);

        // 7. Contato WhatsApp
        const tdContato = document.createElement('td');
        const foneLimpo = o.telefoneContato.replace(/\D/g, '');
        const linkWhats = document.createElement('a');
        linkWhats.href = 'https://wa.me' + foneLimpo;
        linkWhats.target = '_blank';
        linkWhats.rel = 'noopener noreferrer';
        linkWhats.className = 'text-link';
        linkWhats.textContent = o.telefoneContato;
        tdContato.appendChild(linkWhats);
        tr.appendChild(tdContato);

        // 8. Status
        const tdStatus = document.createElement('td');
        const badgeStatus = document.createElement('span');
        badgeStatus.className = o.status === 'ATIVA' ? 'badge badge-ativo' : 'badge badge-inativo';
        badgeStatus.textContent = o.status === 'ATIVA' ? 'Ativa' : 'Encerrada';
        tdStatus.appendChild(badgeStatus);
        tr.appendChild(tdStatus);

        // 9. Ações
        const tdAcoes = document.createElement('td');
        tdAcoes.className = 'table-actions';

        if (o.status === 'ATIVA') {
            const btnEncerrar = document.createElement('button');
            btnEncerrar.type = 'button';
            btnEncerrar.className = 'btn btn-outline btn-sm';
            btnEncerrar.textContent = 'Encerrar';
            btnEncerrar.onclick = () => encerrarOferta(o.id);
            tdAcoes.appendChild(btnEncerrar);
        }

        const btnExcluir = document.createElement('button');
        btnExcluir.type = 'button';
        btnExcluir.className = 'btn btn-danger btn-sm';
        btnExcluir.textContent = 'Excluir';
        btnExcluir.onclick = () => excluirOferta(o.id, o.titulo);
        tdAcoes.appendChild(btnExcluir);

        tr.appendChild(tdAcoes);
        tbody.appendChild(tr);
    });
}

async function enviarFotoServidor(arquivo) {
    const formData = new FormData();
    formData.append('arquivo', arquivo);

    const response = await fetch(API_UPLOAD, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const erroTexto = await response.text();
        throw new Error(erroTexto || 'Erro ao enviar foto.');
    }

    const dados = await response.json();

    return dados.urlImagem;
}
async function salvarOferta(e) {
e.preventDefault();
const fazendaId = document.getElementById('fazenda-ativa').value;
if (!fazendaId) {
exibirMensagem('erro', 'Selecione uma fazenda ativa no topo antes de publicar.');
return;
}
const btnSalvar = document.getElementById('btn-salvar-oferta');
const inputArquivo = document.getElementById('fotoArquivo');
const pesoVal = document.getElementById('pesoMedioArrobas').value;
const valorVal = document.getElementById('valorUnitario').value;
try {
btnSalvar.disabled = true;
btnSalvar.textContent = 'Publicando...';
let urlImagemSalva = './images/bezerros.jpeg';
if (inputArquivo && inputArquivo.files.length > 0) {
urlImagemSalva = await enviarFotoServidor(inputArquivo.files.item(0));
}
const payload = {
fazendaId: Number(fazendaId),
tipoOferta: document.getElementById('tipoOferta').value,
titulo: document.getElementById('titulo').value.trim(),
descricao: document.getElementById('descricao').value.trim(),
racaCategoria: document.getElementById('racaCategoria').value.trim() || null,
quantidade: Number(document.getElementById('quantidade').value),
pesoMedioArrobas: pesoVal ? parseFloat(pesoVal) : null,
valorUnitario: valorVal ? parseFloat(valorVal) : null,
telefoneContato: document.getElementById('telefoneContato').value.trim(),
urlImagem: urlImagemSalva
};
const response = await fetch(API_OFERTAS, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
if (response.ok) {
exibirMensagem('sucesso', 'Oferta publicada com sucesso no mural!');
prepararNovaOferta();
await carregarOfertas();
} else {
const erro = await response.text();
exibirMensagem('erro', erro || 'Erro ao publicar oferta.');
}
} catch (erro) {
exibirMensagem('erro', erro.message || 'Falha de comunicação com o servidor.');
} finally {
btnSalvar.disabled = false;
btnSalvar.textContent = 'Publicar Oferta';
}
}
async function encerrarOferta(id) {
try {
const response = await fetch(API_OFERTAS + '/' + id + '/status?status=VENDIDA', {
method: 'PATCH'
});
if (response.ok) {
exibirMensagem('sucesso', 'Oferta marcada como encerrada/vendida!');
await carregarOfertas();
}
} catch {
exibirMensagem('erro', 'Falha ao encerrar oferta.');
}
}
async function excluirOferta(id, titulo) {
if (!confirm('Deseja realmente excluir a oferta "' + titulo + '"?')) return;
try {
const response = await fetch(API_OFERTAS + '/' + id, { method: 'DELETE' });
if (response.ok) {
exibirMensagem('sucesso', 'Oferta excluída com sucesso!');
await carregarOfertas();
}
} catch {
exibirMensagem('erro', 'Falha ao excluir oferta.');
}
}
function prepararNovaOferta() {
document.getElementById('form-oferta').reset();
document.getElementById('oferta-id').value = '';
document.getElementById('box-preview-foto').style.display = 'none';
document.getElementById('img-preview').src = '';
document.getElementById('titulo').focus();
}