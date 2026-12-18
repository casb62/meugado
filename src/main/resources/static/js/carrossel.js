const slidesBanner = [
    {
        imagem: './images/Suplemento equino.webp',
        badgeTexto: 'Patrocinado',
        badgeClasse: 'badge badge-terracota',
        titulo: 'Nutrição Animal e Suplementos Agro:',
        descricao: 'Aumente o ganho de peso do seu rebanho na seca com condições especiais.',
        textoBotao: 'Saiba mais',
        link: 'https://www.mercadolivre.com.br/suplemento-equino-muscle-horse-turbo-organnact-6kg/p/MLB26259950?pdp_filters=item_id%3AMLB7698190642&from=gshop&matt_tool=54397065&matt_word=&matt_source=google&matt_campaign_id=23440873623&matt_ad_group_id=194474617434&matt_match_type=&matt_network=g&matt_device=c&matt_creative=792396421420&matt_keyword=&matt_ad_position=&matt_ad_type=pla&matt_merchant_id=735128761&matt_product_id=MLB26259950-product&matt_product_partition_id=2519427861834&matt_target_id=aud-2494700565291%3Apla-2519427861834&cq_src=google_ads&cq_cmp=23440873623&cq_net=g&cq_plt=gp&cq_med=pla&gad_source=1&gad_campaignid=23440873623&gbraid=0AAAAAD93qcCknwfSQkFVNuRaUeKoVJyyx&gclid=Cj0KCQiA0JPZBhDlARIsABD51_E_B9RK_KAWacMBCEbUeKQjoxo460sflEi9H0bN1W5816bXBfa96q0aAqYZEALw_wcB" target="_blank" rel="noopener noreferrer" class="btn btn-info btn-sm">Saiba mais</a>'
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