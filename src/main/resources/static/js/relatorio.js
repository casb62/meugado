const API_FAZENDAS = '/api/fazendas';
const API_RELATORIO = '/api/relatorios/completo';
const API_ANIMAIS = '/api/animais';

let relatorioCache = null;
let todosAnimaisCache = new Array();

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasTopbar();
    await carregarDadosRelatorios();

    const filtroInvBusca = document.getElementById('filtro-inv-busca');
    const filtroInvSexo = document.getElementById('filtro-inv-sexo');
    const filtroInvFaixa = document.getElementById('filtro-inv-faixa');
    const filtroMatrizBusca = document.getElementById('filtro-matriz-busca');
    const filtroMatrizCrias = document.getElementById('filtro-matriz-crias');

    if (filtroInvBusca) filtroInvBusca.addEventListener('input', renderizarInventario);
    if (filtroInvSexo) filtroInvSexo.addEventListener('change', renderizarInventario);
    if (filtroInvFaixa) filtroInvFaixa.addEventListener('change', renderizarInventario);
    if (filtroMatrizBusca) filtroMatrizBusca.addEventListener('input', renderizarMatrizes);
    if (filtroMatrizCrias) filtroMatrizCrias.addEventListener('change', renderizarMatrizes);

    window.addEventListener('afterprint', () => {
        document.body.classList.remove('imprimindo-secao');
        document.querySelectorAll('.secao-alvo-impressao').forEach(el => {
            el.classList.remove('secao-alvo-impressao');
        });
    });
});

function imprimirSecao(secaoId) {
    const secao = document.getElementById(secaoId);
    if (!secao) return;

    document.body.classList.add('imprimindo-secao');
    secao.classList.add('secao-alvo-impressao');
    window.print();
}

function imprimirTudo() {
    document.body.classList.remove('imprimindo-secao');
    window.print();
}

function criarTdTexto(texto, negrito) {
    const td = document.createElement('td');
    if (negrito) {
        const strong = document.createElement('strong');
        strong.textContent = texto;
        td.appendChild(strong);
    } else {
        td.textContent = texto;
    }
    return td;
}

function criarTdBadge(texto, classeBadge) {
    const td = document.createElement('td');
    const span = document.createElement('span');
    span.className = 'badge ' + classeBadge;
    span.textContent = texto;
    td.appendChild(span);
    return td;
}

function preencherLinhaVazia(tbody, colunas, mensagem, cor) {
    tbody.innerHTML = '';
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = colunas;
    td.style.textAlign = 'center';
    if (cor) td.style.color = cor;
    td.textContent = mensagem;
    tr.appendChild(td);
    tbody.appendChild(tr);
}

async function carregarFazendasTopbar() {
    const select = document.getElementById('fazenda-ativa');
    if (!select) return;

    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) throw new Error('Falha ao buscar fazendas');

        const fazendas = await response.json();
        select.innerHTML = '';

        if (fazendas.length === 0) {
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = 'Nenhuma fazenda cadastrada';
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
        atualizarTituloFazenda();

        select.addEventListener('change', async () => {
            localStorage.setItem('fazendaAtivaId', select.value);
            atualizarTituloFazenda();
            await carregarDadosRelatorios();
        });
    } catch (erro) {
        console.error('Erro ao carregar fazendas:', erro);
        select.innerHTML = '';
        const opt = document.createElement('option');
        opt.textContent = 'Erro ao carregar fazendas';
        select.appendChild(opt);
    }
}

function atualizarTituloFazenda() {
    const select = document.getElementById('fazenda-ativa');
    const tituloEl = document.getElementById('nome-fazenda-relatorio');
    if (select && tituloEl) {
        tituloEl.textContent = select.options[select.selectedIndex]?.text || 'Fazenda';
    }
}

async function carregarDadosRelatorios() {
    const fazendaId = document.getElementById('fazenda-ativa')?.value;
    if (!fazendaId) return;

    try {
        const [resRel, resAnimais] = await Promise.all([
            fetch(API_RELATORIO + '?fazendaId=' + fazendaId),
            fetch(API_ANIMAIS + '?fazendaId=' + fazendaId)
        ]);

        if (!resRel.ok) {
            const detalhe = await resRel.text();
            throw new Error('HTTP ' + resRel.status + ': ' + detalhe);
        }

        relatorioCache = await resRel.json();
        todosAnimaisCache = resAnimais.ok ? await resAnimais.json() : new Array();

        renderizarEstratificacao(relatorioCache);
        popularSelectFaixas(relatorioCache.estratificacao);
        renderizarInventario();
        renderizarMatrizes();
        renderizarBaixas(relatorioCache);
        renderizarSanidade(relatorioCache.historicoSanitario);
        renderizarOcupacaoPastos(relatorioCache);
        renderizarCarenciaAbate(relatorioCache.carenciasAbate);
        renderizarFinanceiro(relatorioCache, todosAnimaisCache);
        renderizarLotacaoPorPiquete(relatorioCache.lotacaoPiquetes);
    } catch (erro) {
        console.error('Erro ao carregar relatórios:', erro);
        exibirErroNasTabelas('Erro ao carregar os dados do servidor.');
    }
}

function exibirErroNasTabelas(mensagem) {
    const ids = [
        'tabela-estratificacao',
        'tabela-inventario',
        'tabela-matrizes',
        'tabela-baixas',
        'tabela-sanidade',
        'tabela-ocupacao',
        'tabela-carencia',
        'tabela-financeiro',
        'tabela-lotacao-piquete'
    ];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) preencherLinhaVazia(el, 12, mensagem, '#c1121f');
    });
}

// 1. ESTRATIFICAÇÃO
function renderizarEstratificacao(dados) {
    document.getElementById('kpi-ativos').textContent = dados.totalAtivos + ' cabeças';
    document.getElementById('kpi-machos').textContent = dados.totalMachos + ' (' + Number(dados.percentualMachos).toFixed(2) + '%)';
    document.getElementById('kpi-femeas').textContent = dados.totalFemeas + ' (' + Number(dados.percentualFemeas).toFixed(2) + '%)';

    const tbody = document.getElementById('tabela-estratificacao');
    const tfoot = document.getElementById('rodape-estratificacao');
    tbody.innerHTML = '';

    dados.estratificacao.forEach(item => {
        const tr = document.createElement('tr');
        tr.appendChild(criarTdBadge(item.sexo, item.sexo === 'Macho' ? 'badge-indigo' : 'badge-terracota'));
        tr.appendChild(criarTdTexto(item.faixa, true));

        if (item.faixa.includes('3 a 8') && item.quantidade > 0) {
            tr.appendChild(criarTdBadge(item.observacao, 'badge-ativo'));
        } else {
            tr.appendChild(criarTdTexto(item.observacao, false));
        }

        tr.appendChild(criarTdTexto(String(item.quantidade), false));
        tr.appendChild(criarTdTexto(Number(item.percentual).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + '%', false));
        tbody.appendChild(tr);
    });

    tfoot.innerHTML = '';
    const trFoot = document.createElement('tr');
    const tdTotal = criarTdTexto('TOTAL GERAL DO REBANHO ATIVO', true);
    tdTotal.colSpan = 3;
    trFoot.appendChild(tdTotal);
    trFoot.appendChild(criarTdTexto(String(dados.totalAtivos), true));
    trFoot.appendChild(criarTdTexto(dados.totalAtivos > 0 ? '100,00%' : '0,00%', true));
    tfoot.appendChild(trFoot);
}

function popularSelectFaixas(estratificacao) {
    const select = document.getElementById('filtro-inv-faixa');
    if (!select) return;
    select.innerHTML = '';

    const optTodas = document.createElement('option');
    optTodas.value = 'TODAS';
    optTodas.textContent = 'Todas as faixas';
    select.appendChild(optTodas);

    const faixasUnicas = Array.from(new Set(estratificacao.map(e => e.faixa)));
    faixasUnicas.forEach(faixa => {
        const opt = document.createElement('option');
        opt.value = faixa;
        opt.textContent = faixa;
        select.appendChild(opt);
    });
}

// 2. INVENTÁRIO COM IDADES
function renderizarInventario() {
    if (!relatorioCache) return;

    const tbody = document.getElementById('tabela-inventario');
    const termo = (document.getElementById('filtro-inv-busca')?.value || '').toLowerCase().trim();
    const sexo = document.getElementById('filtro-inv-sexo')?.value || 'TODOS';
    const faixa = document.getElementById('filtro-inv-faixa')?.value || 'TODAS';

    const filtrados = relatorioCache.inventarioAtivos.filter(a => {
        const apelido = a.apelido ? a.apelido.toLowerCase() : '';
        const bateTexto = a.brinco.toLowerCase().includes(termo) || apelido.includes(termo) || a.raca.toLowerCase().includes(termo);
        const bateSexo = sexo === 'TODOS' || a.sexo === sexo;
        const bateFaixa = faixa === 'TODAS' || a.faixaEtaria === faixa;
        return bateTexto && bateSexo && bateFaixa;
    });

    if (filtrados.length === 0) {
        preencherLinhaVazia(tbody, 12, 'Nenhum animal encontrado.');
        return;
    }

    tbody.innerHTML = '';
    filtrados.forEach(a => {
        const nascFmt = new Date(a.dataNascimento + 'T00:00:00').toLocaleDateString('pt-BR');
        const pesoFmt = a.pesoAtualKg ? Number(a.pesoAtualKg).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '-';

        const tr = document.createElement('tr');

        tr.appendChild(criarTdTexto(a.brinco, true));
tr.appendChild(criarTdTexto(a.apelido || '-', false));
tr.appendChild(criarTdTexto(a.raca, false));
tr.appendChild(criarTdBadge(a.sexo, a.sexo === 'M' ? 'badge-indigo' : 'badge-terracota'));
tr.appendChild(criarTdTexto(nascFmt, false));
tr.appendChild(criarTdTexto(a.idadeDias + ' d', false));
tr.appendChild(criarTdTexto(a.idadeFormatada, false));
tr.appendChild(criarTdTexto(a.faixaEtaria, false));
tr.appendChild(criarTdTexto(a.piqueteNome, false));
tr.appendChild(criarTdTexto(pesoFmt, false));
tr.appendChild(criarTdTexto(a.maeBrinco, false));
tr.appendChild(criarTdTexto(a.sexo === 'F' ? String(a.numeroCrias) : '-', false));
tbody.appendChild(tr);
});
}
// 3. PESQUISA DE CRIAS POR MATRIZ
function renderizarMatrizes() {
if (!relatorioCache) return;
const tbody = document.getElementById('tabela-matrizes');
const termo = (document.getElementById('filtro-matriz-busca')?.value || '').toLowerCase().trim();
const filtroCrias = document.getElementById('filtro-matriz-crias')?.value || 'TODAS';
const filtradas = relatorioCache.matrizes.filter(m => {
const apelido = m.apelido ? m.apelido.toLowerCase() : '';
const bateTexto = m.brinco.toLowerCase().includes(termo) || apelido.includes(termo) || m.raca.toLowerCase().includes(termo);
const bateCrias =
filtroCrias === 'TODAS' ||
(filtroCrias === 'COM_CRIAS' && m.totalCrias > 0) ||
(filtroCrias === 'SEM_CRIAS' && m.totalCrias === 0);
return bateTexto && bateCrias;
});
if (filtradas.length === 0) {
preencherLinhaVazia(tbody, 8, 'Nenhuma matriz encontrada.');
return;
}
tbody.innerHTML = '';
filtradas.forEach(m => {
const listaBrincos = m.brincosCrias.length > 0 ? m.brincosCrias.join(', ') : 'Nenhuma cria registrada';
const tr = document.createElement('tr');
tr.appendChild(criarTdTexto(m.brinco, true));
tr.appendChild(criarTdTexto(m.apelido || '-', false));
tr.appendChild(criarTdTexto(m.raca, false));
tr.appendChild(criarTdTexto(m.idadeFormatada, false));
tr.appendChild(criarTdBadge(m.status === 'ATIVO' ? 'Ativa' : m.status, m.status === 'ATIVO' ? 'badge-ativo' : 'badge-inativo'));
tr.appendChild(criarTdTexto(String(m.totalCrias), true));
tr.appendChild(criarTdTexto(m.criasMachos + ' M / ' + m.criasFemeas + ' F', false));
tr.appendChild(criarTdTexto(listaBrincos, false));
tbody.appendChild(tr);
});
}
// 4. HISTÓRICO DE BAIXAS
function renderizarBaixas(dados) {
document.getElementById('kpi-vendidos').textContent = dados.totalVendidos + ' (' + Number(dados.percentualVendidos).toFixed(2) + '%)';
document.getElementById('kpi-mortos').textContent = dados.totalMortos + ' (' + Number(dados.percentualMortos).toFixed(2) + '%)';
const tbody = document.getElementById('tabela-baixas');
if (!dados.baixas || dados.baixas.length === 0) {
preencherLinhaVazia(tbody, 7, 'Nenhuma baixa registrada.');
return;
}
tbody.innerHTML = '';
dados.baixas.forEach(b => {
const dataFmt = b.dataBaixa ? new Date(b.dataBaixa + 'T00:00:00').toLocaleDateString('pt-BR') : '-';
const descricaoMotivo = b.status === 'VENDIDO'
? 'Comprador: ' + (b.clienteNome || 'Não informado')
: 'Causa: ' + (b.causaMorte || 'Não informada');
const tr = document.createElement('tr');
tr.appendChild(criarTdTexto(b.brinco, true));
tr.appendChild(criarTdTexto(b.sexo, false));
tr.appendChild(criarTdBadge(b.status === 'VENDIDO' ? 'Venda' : 'Óbito / Morte', b.status === 'VENDIDO' ? 'badge-terracota' : 'badge-inativo'));
tr.appendChild(criarTdTexto(dataFmt, false));
tr.appendChild(criarTdTexto(descricaoMotivo, false));
tr.appendChild(criarTdTexto(b.gtaSaida || '-', false));
tr.appendChild(criarTdTexto(b.observacoesBaixa || '-', false));
tbody.appendChild(tr);
});
}
// 5. SANIDADE E VACINAÇÃO
function renderizarSanidade(aplicacoes) {
const tbody = document.getElementById('tabela-sanidade');
if (!aplicacoes || aplicacoes.length === 0) {
preencherLinhaVazia(tbody, 7, 'Nenhuma aplicação registrada.');
return;
}
tbody.innerHTML = '';
aplicacoes.forEach(ap => {
const dataAplic = new Date(ap.dataAplicacao + 'T00:00:00').toLocaleDateString('pt-BR');
const reforco = ap.dataProximoReforco
? new Date(ap.dataProximoReforco + 'T00:00:00').toLocaleDateString('pt-BR')
: 'Dose única';
const tr = document.createElement('tr');
tr.appendChild(criarTdTexto(dataAplic, false));
tr.appendChild(criarTdTexto(ap.animalBrinco, true));
tr.appendChild(criarTdTexto(ap.vacinaNome, false));
tr.appendChild(criarTdTexto(ap.numeroLote, false));
tr.appendChild(criarTdTexto(reforco, false));
tr.appendChild(criarTdTexto(ap.veterinarioResponsavel || '-', false));
tr.appendChild(criarTdTexto(ap.observacoes || '-', false));
tbody.appendChild(tr);
});
}
// 6. OCUPAÇÃO DE PASTOS
function renderizarOcupacaoPastos(dados) {
const fmtNum = (n) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
document.getElementById('kpi-area-fazenda').textContent = fmtNum(dados.areaTotalFazendaHa) + ' ha';
document.getElementById('kpi-area-piquetes').textContent = fmtNum(dados.areaTotalPiquetesHa) + ' ha';
document.getElementById('kpi-ua-total').textContent = fmtNum(dados.uaTotalFazenda) + ' UA';
document.getElementById('kpi-lotacao-geral').textContent = fmtNum(dados.taxaLotacaoGeralUaHa) + ' UA / ha';
const tbody = document.getElementById('tabela-ocupacao');
if (!dados.lotacaoPiquetes || dados.lotacaoPiquetes.length === 0) {
preencherLinhaVazia(tbody, 6, 'Nenhum piquete cadastrado.');
return;
}
tbody.innerHTML = '';
dados.lotacaoPiquetes.forEach(p => {
const inicio = p.dataInicioOcupacao ? new Date(p.dataInicioOcupacao + 'T00:00:00').toLocaleDateString('pt-BR') : '-';
const tempo = p.status === 'EM_USO' ? p.diasOcupado + ' dias' : '-';
const tr = document.createElement('tr');
tr.appendChild(criarTdTexto(p.nome, true));
tr.appendChild(criarTdTexto(p.tipoCapim || '-', false));
tr.appendChild(criarTdBadge(p.status, 'badge-indigo'));
tr.appendChild(criarTdTexto(inicio, false));
tr.appendChild(criarTdTexto(tempo, false));
tr.appendChild(criarTdTexto(fmtNum(p.areaHa) + ' ha', false));
tbody.appendChild(tr);
});
}
// 7. CARÊNCIA DE ABATE
function renderizarCarenciaAbate(carencias) {
const tbody = document.getElementById('tabela-carencia');
if (!carencias || carencias.length === 0) {
preencherLinhaVazia(tbody, 8, 'Nenhum animal ativo com vacina de carência registrada.');
return;
}
tbody.innerHTML = '';
carencias.forEach(c => {
const dataAplic = new Date(c.dataAplicacao + 'T00:00:00').toLocaleDateString('pt-BR');
const dataLib = new Date(c.dataLiberacaoAbate + 'T00:00:00').toLocaleDateString('pt-BR');
const tr = document.createElement('tr');
tr.appendChild(criarTdTexto(c.animalBrinco, true));
tr.appendChild(criarTdTexto(c.animalApelido || '-', false));
tr.appendChild(criarTdTexto(c.vacinaNome, false));
tr.appendChild(criarTdTexto(c.numeroLote, false));
tr.appendChild(criarTdTexto(dataAplic, false));
tr.appendChild(criarTdTexto(c.carenciaDias + ' dias', false));
tr.appendChild(criarTdTexto(dataLib, false));
tr.appendChild(criarTdBadge(
c.bloqueado ? 'Bloqueado (faltam ' + c.diasRestantes + ' d)' : 'Liberado para Abate',
c.bloqueado ? 'badge-inativo' : 'badge-ativo'
));
tbody.appendChild(tr);
});
}
// 8. FINANCEIRO (VENDAS, COMPRAS E SALDO)
function renderizarFinanceiro(dados, animais) {
const fmtMoeda = (v) => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
document.getElementById('fin-vendas').textContent = fmtMoeda(dados.totalVendas);
document.getElementById('fin-compras').textContent = fmtMoeda(dados.totalCompras);
const elSaldo = document.getElementById('fin-saldo');
elSaldo.textContent = fmtMoeda(dados.saldoFinanceiro);
elSaldo.style.color = Number(dados.saldoFinanceiro) >= 0 ? 'var(--sucesso)' : 'var(--perigo)';
const tbody = document.getElementById('tabela-financeiro');
const movimentacoes = new Array();
animais.forEach(a => {
if (a.tipoOrigem === 'COMPRA' && a.valorCompra != null) {
movimentacoes.push({
tipo: 'COMPRA',
data: a.dataCompra || a.dataNascimento,
brinco: a.brinco,
parceiro: a.fornecedorNome || 'Fornecedor não informado',
gta: a.gtaEntrada || '-',
peso: a.pesoAtualKg,
valor: Number(a.valorCompra)
});
}
if (a.status === 'VENDIDO' && a.valorVenda != null) {
movimentacoes.push({
tipo: 'VENDA',
data: a.dataBaixa,
brinco: a.brinco,
parceiro: a.clienteNome || 'Cliente não informado',
gta: a.gtaSaida || '-',
peso: a.pesoSaidaKg,
valor: Number(a.valorVenda)
});
}
});
if (movimentacoes.length === 0) {
preencherLinhaVazia(tbody, 7, 'Nenhuma movimentação financeira de compra ou venda registrada.');
return;
}
movimentacoes.sort((a, b) => (b.data || '').localeCompare(a.data || ''));
tbody.innerHTML = '';
movimentacoes.forEach(m => {
const dataFmt = m.data ? new Date(m.data + 'T00:00:00').toLocaleDateString('pt-BR') : '-';
const pesoFmt = m.peso ? Number(m.peso).toLocaleString('pt-BR', { minimumFractionDigits: 2 }) + ' kg' : '-';
const tr = document.createElement('tr');
tr.appendChild(criarTdBadge(m.tipo === 'VENDA' ? 'Venda (+)' : 'Compra (-)', m.tipo === 'VENDA' ? 'badge-ativo' : 'badge-terracota'));
tr.appendChild(criarTdTexto(dataFmt, false));
tr.appendChild(criarTdTexto(m.brinco, true));
tr.appendChild(criarTdTexto(m.parceiro, false));
tr.appendChild(criarTdTexto(m.gta, false));
tr.appendChild(criarTdTexto(pesoFmt, false));
tr.appendChild(criarTdTexto(fmtMoeda(m.valor), true));
tbody.appendChild(tr);
});
}
// 9. LOTAÇÃO POR PIQUETE
function renderizarLotacaoPorPiquete(piquetes) {
const tbody = document.getElementById('tabela-lotacao-piquete');
if (!piquetes || piquetes.length === 0) {
preencherLinhaVazia(tbody, 8, 'Nenhum piquete cadastrado.');
return;
}
const fmtNum = (n) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
tbody.innerHTML = '';
piquetes.forEach(p => {
const tr = document.createElement('tr');
tr.appendChild(criarTdTexto(p.nome, true));
tr.appendChild(criarTdTexto(fmtNum(p.areaHa) + ' ha', false));
tr.appendChild(criarTdTexto(String(p.quantidadeAnimais), false));
tr.appendChild(criarTdTexto(fmtNum(p.pesoTotalKg) + ' kg', false));
tr.appendChild(criarTdTexto(fmtNum(p.uaAtual) + ' UA', false));
tr.appendChild(criarTdTexto(p.capacidadeUa ? fmtNum(p.capacidadeUa) + ' UA' : '-', false));
tr.appendChild(criarTdTexto(fmtNum(p.taxaLotacaoUaHa) + ' UA / ha', true));
if (p.percentualOcupacaoCapacidade != null) {
const perc = Number(p.percentualOcupacaoCapacidade);
const badgeClasse = perc > 100 ? 'badge-inativo' : (perc >= 80 ? 'badge-terracota' : 'badge-ativo');
tr.appendChild(criarTdBadge(perc.toFixed(1) + '%', badgeClasse));
} else {
tr.appendChild(criarTdTexto('Não definida', false));
}
tbody.appendChild(tr);
});
}