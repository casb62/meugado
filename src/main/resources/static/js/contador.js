document.addEventListener('DOMContentLoaded', () => {
    iniciarContadorAcessos();
});

async function iniciarContadorAcessos() {
    const elAcessos = document.getElementById('contador-acessos');
    const elOnline = document.getElementById('usuarios-online');
    if (!elAcessos || !elOnline) return;

    // Gera ou recupera um ID único para esta aba/sessão do navegador
    let sessaoId = sessionStorage.getItem('meugadoSessaoId');
    if (!sessaoId) {
        sessaoId = 'sessao_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
        sessionStorage.setItem('meugadoSessaoId', sessaoId);
    }

    const jaContabilizado = sessionStorage.getItem('meugadoAcessoContado');

    // Primeira abertura na aba: usa POST para somar +1; recarregamentos (F5): usa GET
    const url = jaContabilizado
        ? `/api/acessos?sessaoId=${encodeURIComponent(sessaoId)}`
        : `/api/acessos/registrar?sessaoId=${encodeURIComponent(sessaoId)}`;
    const metodo = jaContabilizado ? 'GET' : 'POST';

    await atualizarDadosAcesso(url, metodo, elAcessos, elOnline);
    sessionStorage.setItem('meugadoAcessoContado', 'true');

    // Mantém a sessão ativa (heartbeat a cada 60s) usando apenas GET para não inflar acessos
    setInterval(() => {
        atualizarDadosAcesso(`/api/acessos?sessaoId=${encodeURIComponent(sessaoId)}`, 'GET', elAcessos, elOnline);
    }, 60000);
}

async function atualizarDadosAcesso(url, metodo, elAcessos, elOnline) {
    try {
        const response = await fetch(url, { method: metodo });
        if (response.ok) {
            const dados = await response.json();
            elAcessos.textContent = Number(dados.totalAcessos).toLocaleString('pt-BR');
            elOnline.textContent = Number(dados.usuariosOnline).toLocaleString('pt-BR');
        }
    } catch {
        elAcessos.textContent = '-';
    }
}