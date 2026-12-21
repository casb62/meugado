const slidesBanner = [
    {
        imagem: './images/Suplemento equino.webp',
        badgeTexto: 'Patrocinado',
        badgeClasse: 'badge badge-terracota',
        titulo: 'Nutrição Animal e Suplementos Agro:',
        descricao: 'Aumente o ganho de peso do seu rebanho na seca com condições especiais.',
        textoBotao: 'Saiba mais',
        link: 'https://mercadolivre.com.br>Saiba mais</a>'
    },
    {
        imagem: './images/bezerros.jpeg',
        badgeTexto: 'Oferta de Criador',
        badgeClasse: 'badge badge-ativo',
        titulo: 'Lote com 30 Bezerros Nelore (Mococa - SP):',
        descricao: 'Desmamados, vacinados contra Aftosa e Clostridiose. Média de 7 arrobas.',
        textoBotao: 'Ver Oferta',
        link: './ofertas.html'
    },
    {
        imagem: './images/loja.jpeg',
        badgeTexto: 'Parceiro Agro',
        badgeClasse: 'badge badge-indigo',
        titulo: 'Agropecuária Regional:',
        descricao: 'Linha completa de vacinas, vermífugos e brincos de identificação.',
        textoBotao: 'Conferir',
        link: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8fSAae9vKWmgZKbA3eSwkaLu3n2K1QawerZ26_DhcgA&s=10'
    }
];

let indiceAtual = 0;
let intervaloCarrossel = null;

document.addEventListener('DOMContentLoaded', () => {
    const banner = document.getElementById('banner-publicidade');
    if (!banner || slidesBanner.length === 0) return;

    iniciarRotacaoAutomatica();

    // Pausa a troca automática quando o usuário passa o mouse para ler ou clicar
    banner.addEventListener('mouseenter', () => clearInterval(intervaloCarrossel));
    banner.addEventListener('mouseleave', iniciarRotacaoAutomatica);
});

function iniciarRotacaoAutomatica() {
    clearInterval(intervaloCarrossel);
    intervaloCarrossel = setInterval(() => {
        mudarSlide(1);
    }, 5000); // Troca a cada 5 segundos
}

function mudarSlide(direcao) {
    const content = document.querySelector('.ad-content');
    if (!content) return;

    indiceAtual = (indiceAtual + direcao + slidesBanner.length) % slidesBanner.length;
    const item = slidesBanner[indiceAtual];

    content.classList.add('ad-fade');

    setTimeout(() => {
        document.getElementById('ad-img').src = item.imagem;
        document.getElementById('ad-titulo').textContent = item.titulo;
        document.getElementById('ad-descricao').textContent = item.descricao;

        const badge = document.getElementById('ad-badge');
        badge.textContent = item.badgeTexto;
        badge.className = item.badgeClasse;

        const link = document.getElementById('ad-link');
        link.textContent = item.textoBotao;
        link.href = item.link;

        content.classList.remove('ad-fade');
    }, 200);
}