document.addEventListener('DOMContentLoaded', () => {
    atualizarSaudacaoUsuario();
});

async function atualizarSaudacaoUsuario() {
    const spansSaudacao = document.querySelectorAll('.context-bar span');
    let spanAlvo = null;

    spansSaudacao.forEach(span => {
        if (span.textContent.includes('Olá,')) {
            spanAlvo = span;
        }
    });

    if (!spanAlvo) return;

    // Exibe imediatamente o nome salvo na sessão atual enquanto valida no servidor
    const nomeSalvo = sessionStorage.getItem('meugadoUsuarioNome');
    if (nomeSalvo) {
        spanAlvo.textContent = 'Olá, ' + nomeSalvo;
    }

    try {
        const response = await fetch('/api/usuarios/me');
        if (response.ok) {
            const usuario = await response.json();
            const primeiroNome = usuario.nome.split(' ')[0];
            sessionStorage.setItem('meugadoUsuarioNome', primeiroNome);
            spanAlvo.textContent = 'Olá, ' + primeiroNome;
        }
    } catch {}
}
