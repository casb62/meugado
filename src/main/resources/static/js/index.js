const API_FAZENDAS = '/api/fazendas';

document.addEventListener('DOMContentLoaded', () => {
    carregarFazendasAtivas();
});

async function carregarFazendasAtivas() {
    const select = document.getElementById('fazenda-ativa');
    if (!select) return;

    try {
        const response = await fetch(API_FAZENDAS);
        if (!response.ok) throw new Error('Erro ao carregar fazendas');

        const fazendas = await response.json();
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

        // Salva a seleção caso o usuário troque de fazenda
        select.addEventListener('change', () => {
            localStorage.setItem('fazendaAtivaId', select.value);
        });
    } catch {
        select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}