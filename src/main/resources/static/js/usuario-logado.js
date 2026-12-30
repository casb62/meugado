document.addEventListener('DOMContentLoaded', () => {
    verificarAcessoNegadoUrl();
    carregarContextoUsuarioEPerfil();
});

function verificarAcessoNegadoUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('acessoNegado')) {
        alert('Acesso negado: seu perfil não possui permissão para acessar aquela página.');
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

async function carregarContextoUsuarioEPerfil() {
    const spansSaudacao = document.querySelectorAll('.context-bar span');
    let spanAlvo = null;

    spansSaudacao.forEach(span => {
        if (span.textContent.includes('Olá,')) {
            spanAlvo = span;
        }
    });

    const nomeSalvo = sessionStorage.getItem('meugadoUsuarioNome');
    const perfilSalvo = sessionStorage.getItem('meugadoUsuarioPerfil');

    if (nomeSalvo && perfilSalvo) {
        renderizarSaudacaoEPerfil(spanAlvo, nomeSalvo, perfilSalvo);
        aplicarPermissoesNaInterface(perfilSalvo);
    }

    try {
        const response = await fetch('/api/usuarios/me');
        if (response.ok) {
            const usuario = await response.json();
            const primeiroNome = usuario.nome.split(' ').at(0);
            const perfil = usuario.perfil;

            sessionStorage.setItem('meugadoUsuarioNome', primeiroNome);
            sessionStorage.setItem('meugadoUsuarioPerfil', perfil);

            renderizarSaudacaoEPerfil(spanAlvo, primeiroNome, perfil);
            aplicarPermissoesNaInterface(perfil);
        }
    } catch {}
}

function renderizarSaudacaoEPerfil(spanAlvo, nome, perfil) {
    if (!spanAlvo) return;
    spanAlvo.innerHTML = '';

    const texto = document.createTextNode('Olá, ' + nome + ' ');
    const badge = document.createElement('span');
    badge.className = 'badge badge-indigo';
    badge.textContent = perfil;

    spanAlvo.appendChild(texto);
    spanAlvo.appendChild(badge);
}

function ocultarItemMenuGlobal(arquivoHtml) {
    const link = document.querySelector('.global-menu a[href*="' + arquivoHtml + '"]');
    if (link && link.parentElement) {
        link.parentElement.style.display = 'none';
    }
}

function ocultarLinkSidebar(trechoHref) {
    const links = document.querySelectorAll('.sidebar a[href*="' + trechoHref + '"]');
    links.forEach(link => {
        if (link.parentElement) {
            link.parentElement.style.display = 'none';
        }
    });
}

function ativarModoSomenteVisualizacao(secaoFormId) {
    document.body.classList.add('somente-visualizacao');
    if (secaoFormId) {
        const secaoForm = document.getElementById(secaoFormId);
        if (secaoForm) secaoForm.style.display = 'none';
    }
    ocultarLinkSidebar('#secao-formulario');
}

function aplicarPermissoesNaInterface(perfil) {
    const paginaAtual = window.location.pathname.split('/').pop() || 'index.html';

    // ======================================================================
    // PERFIL: VETERINÁRIO
    // ======================================================================
    if (perfil === 'VETERINARIO') {
        // Telas bloqueadas no menu superior
        ocultarItemMenuGlobal('usuario.html');
        ocultarItemMenuGlobal('propriedade.html');
        ocultarItemMenuGlobal('animal.html');
        ocultarItemMenuGlobal('parceiro.html');
        ocultarItemMenuGlobal('oferta.html');

        // Na tela Início: apenas visualizar (oculta ações rápidas de cadastro e botões "Abrir" dos alertas)
        if (paginaAtual === 'index.html') {
            ocultarLinkSidebar('animal.html');
            ocultarLinkSidebar('propriedade.html');
            document.body.classList.add('somente-visualizacao');
        }
    }

    // ======================================================================
    // PERFIL: OPERADOR
    // ======================================================================
    if (perfil === 'OPERADOR') {
        // Na tela Início: Total, menos gerenciar propriedades
        if (paginaAtual === 'index.html') {
            ocultarLinkSidebar('propriedade.html');
        }

        // Usuários, Parceiros e Ofertas: apenas Visualizar
        if (paginaAtual === 'usuario.html' || paginaAtual === 'parceiro.html' || paginaAtual === 'oferta.html') {
            ativarModoSomenteVisualizacao('secao-formulario');
        }

        // Propriedades: apenas Visualizar fazendas (mantém o link para cadastrar piquetes)
        if (paginaAtual === 'propriedade.html') {
            ativarModoSomenteVisualizacao('secao-formulario');
        }

        // Vacinas: Registrar aplicação e visualizar (oculta cadastro/edição/exclusão do catálogo)
        if (paginaAtual === 'vacina.html') {
            ativarModoSomenteVisualizacao('secao-formulario');
        }
    }
}