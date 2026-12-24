let slidesBanner = [
    {
        imagem: './images/Suplemento equino.webp',
        badgeTexto: 'Patrocinado',
        badgeClasse: 'badge badge-terracota',
        titulo: 'Nutrição Animal e Suplementos Agro:',
        descricao: 'Aumente o ganho de peso do seu rebanho na seca com condições especiais.',
        textoBotao: 'Ver Mural',
        link: './oferta.html'
    },
    {
        imagem: './images/bezerros.jpeg',
        badgeTexto: 'Oferta de Criador',
        badgeClasse: 'badge badge-ativo',
        titulo: 'Mural de Negócios MeuGado:',
        descricao: 'Confira lotes de gado e insumos anunciados pelos criadores da região.',
        textoBotao: 'Ver Ofertas',
        link: './oferta.html'
    }
];

let indiceAtual = 0;
let intervaloCarrossel = null;

document.addEventListener('DOMContentLoaded', async () => {
    const banner = document.getElementById('banner-publicidade');
    if (!banner) return;

    await carregarOfertasNoCarrossel();
    iniciarRotacaoAutomatica();

    banner.addEventListener('mouseenter', () => clearInterval(intervaloCarrossel));
    banner.addEventListener('mouseleave', iniciarRotacaoAutomatica);
});

async function carregarOfertasNoCarrossel() {
    try {
        const response = await fetch('/api/ofertas?apenasAtivas=true');
        if (!response.ok) return;

        const ofertas = await response.json();
        if (ofertas.length > 0) {
            const slidesDinamicos = ofertas.map(o => ({
                imagem: o.urlImagem || './images/bezerros.jpeg',
                badgeTexto: o.tipoOferta === 'LOTE_GADO' ? 'Oferta de Criador' : 'Parceiro Agro',
                badgeClasse: o.tipoOferta === 'LOTE_GADO' ? 'badge badge-ativo' : 'badge badge-indigo',
                titulo: o.titulo + ' (' + o.municipioUf + '):',
                descricao: o.descricao,
                textoBotao: 'Ver Oferta',
                link: './oferta.html'
            }));

            slidesBanner = slidesDinamicos.concat(slidesBanner);
            atualizarDomSlide(slidesBanner.at(0));
        }
    } catch {}
}

function iniciarRotacaoAutomatica() {
    clearInterval(intervaloCarrossel);
    intervaloCarrossel = setInterval(() => {
        mudarSlide(1);
    }, 5000);
}

function mudarSlide(direcao) {
    const content = document.querySelector('.ad-content');
    if (!content || slidesBanner.length === 0) return;

    indiceAtual = (indiceAtual + direcao + slidesBanner.length) % slidesBanner.length;
    content.classList.add('ad-fade');

    setTimeout(() => {
        atualizarDomSlide(slidesBanner.at(indiceAtual));
        content.classList.remove('ad-fade');
    }, 200);
}

function atualizarDomSlide(item) {
    if (!item) return;

    const imgEl = document.getElementById('ad-img');
    const tituloEl = document.getElementById('ad-titulo');
    const descEl = document.getElementById('ad-descricao');
    const badgeEl = document.getElementById('ad-badge');
    const linkEl = document.getElementById('ad-link');

    if (imgEl) imgEl.src = item.imagem;
    if (tituloEl) tituloEl.textContent = item.titulo;
    if (descEl) descEl.textContent = item.descricao;

    if (badgeEl) {
        badgeEl.textContent = item.badgeTexto;
        badgeEl.className = item.badgeClasse;
    }

    if (linkEl) {
        linkEl.textContent = item.textoBotao;
        linkEl.href = item.link;
        linkEl.removeAttribute('target');
    }
}
