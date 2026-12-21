const API_FAZENDAS = '/api/fazendas';
const API_ANIMAIS = '/api/animais';
const API_PIQUETES = '/api/piquetes';
const API_VACINAS = '/api/vacinas';
const API_APLICACOES = '/api/aplicacoes-vacina';

let listaFazendasCache = [];

document.addEventListener('DOMContentLoaded', async () => {
    await carregarFazendasAtivas();
    await atualizarDashboard();
});

async function carregarFazendasAtivas() {
    const select = document.getElementById('fazenda-ativa');
    if (!select) return;

    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) throw new Error('Erro ao carregar fazendas');

        listaFazendasCache = await response.json();
        select.innerHTML = '';

        if (listaFazendasCache.length === 0) {
            select.innerHTML = '<option value="">Nenhuma fazenda cadastrada</option>';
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

        localStorage.setItem('fazendaAtivaId', select.value);

        select.addEventListener('change', async () => {
            localStorage.setItem('fazendaAtivaId', select.value);
            await atualizarDashboard();
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}

async function atualizarDashboard() {
    const fazendaId = document.getElementById('fazenda-ativa')?.value;
    const tbodyAlertas = document.getElementById('dash-alertas');

    if (!fazendaId) {
        if (tbodyAlertas) {
            tbodyAlertas.innerHTML = '<tr><td colspan="4" style="text-align: center;">Cadastre uma fazenda para visualizar os indicadores.</td></tr>';
        }
        return;
    }

    const fazendaAtual = listaFazendasCache.find(f => String(f.id) === String(fazendaId));

    try {
        const [resAnimais, resPiquetes, resVacinas, resAplicacoes] = await Promise.all([
            fetch(`${API_ANIMAIS}?fazendaId=${fazendaId}`),
            fetch(`${API_PIQUETES}?fazendaId=${fazendaId}`),
            fetch(`${API_VACINAS}?fazendaId=${fazendaId}`),
            fetch(`${API_APLICACOES}?fazendaId=${fazendaId}`)
        ]);

        const animais = resAnimais.ok ? await resAnimais.json() : [];
        const piquetes = resPiquetes.ok ? await resPiquetes.json() : [];
        const vacinas = resVacinas.ok ? await resVacinas.json() : [];
        const aplicacoes = resAplicacoes.ok ? await resAplicacoes.json() : [];

        calcularIndicadores(fazendaAtual, animais, piquetes, vacinas);
        gerarAlertasReais(animais, piquetes, vacinas, aplicacoes);
    } catch {
        if (tbodyAlertas) {
            tbodyAlertas.innerHTML = '<tr><td colspan="4" style="text-align: center; color: #c1121f;">Erro ao carregar indicadores da fazenda.</td></tr>';
        }
    }
}

function calcularIndicadores(fazenda, animais, piquetes, vacinas) {
    // 1. Rebanho Ativo
    const ativos = animais.filter(a => a.status === 'ATIVO');
    const elRebanho = document.getElementById('dash-rebanho');
    if (elRebanho) {
        elRebanho.textContent = `${ativos.length} ${ativos.length === 1 ? 'cabeça' : 'cabeças'}`;
    }

    // 2. Taxa de Lotação (UA/ha) — 1 UA = 450 kg (animais sem peso cadastrado estimam 300 kg)
    const pesoTotalKg = ativos.reduce((soma, a) => soma + (a.pesoAtualKg ? Number(a.pesoAtualKg) : 300), 0);
    const totalUA = pesoTotalKg / 450;

    // Usa a soma das áreas dos piquetes; se não houver piquetes, usa a área total da fazenda
    const areaPiquetes = piquetes.reduce((soma, p) => soma + Number(p.areaHa), 0);
    const areaBase = areaPiquetes > 0 ? areaPiquetes : (fazenda ? Number(fazenda.areaTotalHa) : 0);

    const taxaLotacao = areaBase > 0 ? (totalUA / areaBase) : 0;
    const elLotacao = document.getElementById('dash-lotacao');
    if (elLotacao) {
        elLotacao.textContent = `${taxaLotacao.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} UA / ha`;
    }

    // 3. Total de Doses de Vacinas em Estoque
    const totalDoses = vacinas.reduce((soma, v) => soma + Number(v.dosesEstoque), 0);
    const elVacinas = document.getElementById('dash-vacinas');
    if (elVacinas) {
        elVacinas.textContent = `${totalDoses} ${totalDoses === 1 ? 'dose' : 'doses'}`;
    }

    // 4. Pastos em Uso
    const emUso = piquetes.filter(p => p.status === 'EM_USO').length;
    const elPastos = document.getElementById('dash-pastos');
    if (elPastos) {
        elPastos.textContent = `${emUso} de ${piquetes.length} piquetes`;
    }
}

function gerarAlertasReais(animais, piquetes, vacinas, aplicacoes) {
    const tbody = document.getElementById('dash-alertas');
    if (!tbody) return;

    const alertas = [];
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const em15Dias = new Date(hoje);
    em15Dias.setDate(hoje.getDate() + 15);

    // Alerta 1: Vacinas vencidas ou com estoque baixo (<= 15 doses)
    vacinas.forEach(v => {
        const dataVal = new Date(v.dataValidade + 'T00:00:00');
        if (dataVal < hoje) {
            alertas.push({
                prioridade: '<span class="badge badge-perigo">Alta</span>',
                descricao: `Vacina <strong>${v.nome}</strong> (Lote ${v.numeroLote}) está vencida`,
                prazo: `Venceu em ${dataVal.toLocaleDateString('pt-BR')}`,
                link: './vacina.html'
            });
        } else if (v.dosesEstoque <= 15) {
            alertas.push({
                prioridade: '<span class="badge badge-indigo">Estoque</span>',
                descricao: `Estoque baixo: <strong>${v.nome}</strong> (restam ${v.dosesEstoque} doses)`,
                prazo: 'Repor estoque',
                link: './vacina.html'
            });
        }
    });

    // Alerta 2: Reforços de vacina vencidos ou vencendo nos próximos 15 dias
    aplicacoes.forEach(ap => {
        if (ap.dataProximoReforco) {
            const dataRef = new Date(ap.dataProximoReforco + 'T00:00:00');
            if (dataRef <= em15Dias) {
                const atrasado = dataRef < hoje;
                alertas.push({
                    prioridade: atrasado
                        ? '<span class="badge badge-perigo">Alta</span>'
                        : '<span class="badge badge-terracota">Média</span>',
                    descricao: `Brinco <strong>${ap.animalBrinco}</strong>: reforço de <strong>${ap.vacinaNome}</strong>`,
                    prazo: atrasado
                        ? `Atrasado (${dataRef.toLocaleDateString('pt-BR')})`
                        : `Vence em ${dataRef.toLocaleDateString('pt-BR')}`,
                    link: './vacina.html'
                });
            }
        }
    });

    // Alerta 3: Piquetes em uso há mais de 45 dias (sugestão de rotação de pasto)
    piquetes.forEach(p => {
        if (p.status === 'EM_USO' && p.dataInicioOcupacao) {
            const inicio = new Date(p.dataInicioOcupacao + 'T00:00:00');
            const diasOcupado = Math.floor((hoje - inicio) / (1000 * 60 * 60 * 24));
            if (diasOcupado >= 45) {
                alertas.push({
                    prioridade: '<span class="badge badge-terracota">Média</span>',
                    descricao: `<strong>${p.nome}</strong>: ${diasOcupado} dias de ocupação contínua`,
                    prazo: 'Sugestão de troca de pasto',
                    link: './piquete.html'
                });
            }
        }
    });

    // Alerta 4: Animais ativos sem piquete alocado
    const semPiquete = animais.filter(a => a.status === 'ATIVO' && !a.piqueteId).length;
    if (semPiquete > 0) {
        alertas.push({
            prioridade: '<span class="badge badge-indigo">Manejo</span>',
            descricao: `${semPiquete} ${semPiquete === 1 ? 'animal ativo está' : 'animais ativos estão'} sem piquete definido`,
            prazo: 'Alocar no pasto',
            link: './animal.html'
        });
    }

    tbody.innerHTML = '';

    if (alertas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">Nenhuma pendência ou alerta crítico para esta fazenda no momento.</td></tr>';
        return;
    }

    alertas.forEach(alerta => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${alerta.prioridade}</td>
            <td>${alerta.descricao}</td>
            <td>${alerta.prazo}</td>
            <td class="table-actions">
                <a href="${alerta.link}" class="btn btn-outline btn-sm">Abrir</a>
            </td>
        `;
        tbody.appendChild(tr);
    });
}
