/* ==========================================================================
   NATAL M&M — Lógica da Aplicação & Integração com API de Filmes
   ========================================================================== */

const STORAGE_KEY = 'natal_mm_state_v1';

// Notas IMDb conhecidas para enriquecer resultados da API do iTunes
const KNOWN_RATINGS = {
  'o grinch': '6.4',
  'the grinch': '6.4',
  'how the grinch stole christmas': '6.3',
  'aconteceu no natal do mickey': '7.1',
  "mickey's once upon a christmas": '7.1',
  'o estranho mundo de jack': '7.9',
  'the nightmare before christmas': '7.9',
  'esqueceram de mim': '7.7',
  'home alone': '7.7',
  'o natal do charlie brown': '8.3',
  'a charlie brown christmas': '8.3',
  'klaus': '8.2',
  'o expresso polar': '6.6',
  'the polar express': '6.6',
  'a origem dos guardiões': '7.2',
  'rise of the guardians': '7.2',
  'operação presente': '7.1',
  'arthur christmas': '7.1',
  'shrek bate o sino': '6.5',
  'shrek the halls': '6.5',
  'aconteceu de novo no natal do mickey': '6.4',
  "mickey's twice upon a christmas": '6.4',
  'frozen': '7.4',
  'a era do gelo': '7.5'
};

// Gera uma capa ilustrada em SVG como fallback garantido (nunca quebra imagem!)
function createFallbackPoster(title, accent = '#7ed957') {
  const safeTitle = String(title || 'Filme de Natal')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#143322"/>
          <stop offset="100%" stop-color="#09150e"/>
        </linearGradient>
      </defs>
      <rect width="400" height="600" fill="url(#g)"/>
      <circle cx="330" cy="90" r="90" fill="${accent}" opacity="0.15"/>
      <circle cx="70" cy="510" r="110" fill="#e63946" opacity="0.16"/>
      <text x="200" y="255" text-anchor="middle" font-size="68">🎄</text>
      <foreignObject x="28" y="300" width="344" height="220">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:sans-serif;color:#f4f9f5;font-size:26px;font-weight:700;text-align:center;line-height:1.25;">
          ${safeTitle}
        </div>
      </foreignObject>
      <text x="200" y="555" text-anchor="middle" font-family="sans-serif" font-size="16" fill="${accent}" font-weight="700">NATAL M&amp;M</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

// Filmes iniciais pedidos no briefing (com capas oficiais IMDb/Amazon)
const DEFAULT_MOVIES = [
  {
    id: 'grinch-2000',
    imdbId: 'tt0170016',
    title: 'O Grinch (Live-Action)',
    year: '2000',
    duration: '1h 44min',
    genre: 'Comédia • Clássico Live-Action',
    rating: '6.4',
    isCartoon: false,
    synopsis:
      'O clássico inesquecível estrelado por Jim Carrey! Vivendo isolado nas montanhas com seu cãozinho Max, o Grinch odeia o Natal e decide se disfarçar de Papai Noel para roubar todos os presentes e enfeites de Quemlândia — até conhecer a doce Cindy Lou Quem.',
    poster: 'https://m.media-amazon.com/images/M/MV5BZDFhMjEwOWItYmYxNy00NjIxLWFiMmUtNjU5ZDFjNzYwY2I2XkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: true,
    coupleRating: 0
  },
  {
    id: 'grinch-2018',
    imdbId: 'tt2709692',
    title: 'O Grinch (Animação)',
    year: '2018',
    duration: '1h 25min',
    genre: 'Animação • Comédia',
    rating: '6.4',
    isCartoon: true,
    synopsis:
      'Um rabugento verde e peludo vive isolado em uma caverna no topo do Monte Crumpit com seu fiel cãozinho Max. Irritado com a alegria exagerada dos moradores de Quemlândia, o Grinch bola um plano mirabolante para roubar o Natal — mas a doçura da pequena Cindy Lou pode fazer seu coração crescer três tamanhos.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMzM4OTcxNzQtMTQ3OC00ZGVmLWJmNDUtYzczZmU2ZDFmOTdhXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: true,
    coupleRating: 0
  },
  {
    id: 'mickey-natal-1999',
    imdbId: 'tt0238414',
    title: 'Aconteceu no Natal do Mickey',
    year: '1999',
    duration: '1h 06min',
    genre: 'Animação • Família',
    rating: '7.1',
    isCartoon: true,
    synopsis:
      'Três histórias mágicas e emocionantes de Natal estreladas pela turma clássica da Disney: Huguinho, Zezinho e Luisinho presos em um dia de Natal infinito, Pateta e Max tentando provar que o Papai Noel existe, e Mickey e Minnie descobrindo o verdadeiro valor de presentear quem se ama.',
    poster: 'https://m.media-amazon.com/images/M/MV5BYjJiNzcyY2MtODBmYi00NWM4LWIzYzUtMjc3ZjkzMWJlNzlhXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'estranho-mundo-jack-1993',
    imdbId: 'tt0107688',
    title: 'O Estranho Mundo de Jack',
    year: '1993',
    duration: '1h 16min',
    genre: 'Animação • Musical',
    rating: '7.9',
    isCartoon: true,
    synopsis:
      'Jack Skellington, o Rei das Abóboras da Cidade do Halloween, está entediado com a mesma rotina assustadora todo ano. Ao descobrir por acidente a alegre Cidade do Natal, ele decide assumir o papel de Papai Noel — gerando uma mistura inesquecível de magia, música e confusão.',
    poster: 'https://m.media-amazon.com/images/M/MV5BNmYxOTAzZWYtOGI3Yi00ODc3LTk5ZjYtZTY0MzVkZTg3YmRiXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'esqueceram-de-mim-1990',
    imdbId: 'tt0099785',
    title: 'Esqueceram de Mim',
    year: '1990',
    duration: '1h 43min',
    genre: 'Comédia • Clássico',
    rating: '7.7',
    isCartoon: false,
    synopsis:
      'Quando a família McCallister viaja às pressas para Paris no Natal, eles acabam esquecendo o pequeno Kevin, de 8 anos, sozinho em casa. O que parecia o sonho de qualquer criança vira uma batalha hilária quando dois ladrões atrapalhados tentam invadir a casa.',
    poster: 'https://m.media-amazon.com/images/M/MV5BNzNmNmQ2ZDEtMTc1MS00NjNiLThlMGUtZmQxNTg1Nzg5NWMzXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'charlie-brown-1965',
    imdbId: 'tt0059026',
    title: 'O Natal do Charlie Brown',
    year: '1965',
    duration: '25min',
    genre: 'Animação • Clássico',
    rating: '8.3',
    isCartoon: true,
    synopsis:
      'Mesmo com o clima festivo por toda parte, Charlie Brown se sente desanimado com o excesso de comercialismo no Natal. Ao dirigir a peça da escola e escolher uma pequena árvore de Natal frágil, ele e Snoopy redescobrem o verdadeiro e aconchegante significado da data.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMjViMWMxNWItYTk2OC00MWQwLWIyMzktNDQ4YWIyYjcxZGIyXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'klaus-2019',
    imdbId: 'tt4729430',
    title: 'Klaus',
    year: '2019',
    duration: '1h 36min',
    genre: 'Animação 2D • Emocionante',
    rating: '8.2',
    isCartoon: true,
    synopsis:
      'Um carteiro egoísta enviado para uma ilha gelada e dividida por brigas faz amizade com Klaus, um misterioso carpinteiro solitário que fabrica brinquedos. Uma das animações de Natal mais bonitas e premiadas já feitas.',
    poster: 'https://m.media-amazon.com/images/M/MV5BZDA4ODhlMzctNGRmYi00NmViLTkxZGYtZjRkNGQ5YzYwYWVlXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'expresso-polar-2004',
    imdbId: 'tt0338348',
    title: 'O Expresso Polar',
    year: '2004',
    duration: '1h 40min',
    genre: 'Animação • Aventura',
    rating: '6.6',
    isCartoon: true,
    synopsis:
      'Na véspera de Natal, um menino que começa a duvidar da existência do Papai Noel embarca em um trem mágico rumo ao Polo Norte. Chocolate quente, neve e pura nostalgia natalina.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMTM1NTU0NTE4MV5BMl5BanBnXkFtZTcwMTQ0MjEzMw@@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'esqueceram-de-mim-2-1992',
    imdbId: 'tt0104431',
    title: 'Esqueceram de Mim 2: Perdido em Nova York',
    year: '1992',
    duration: '2h 00min',
    genre: 'Comédia • Clássico',
    rating: '6.9',
    isCartoon: false,
    synopsis:
      'Kevin se perde da família no aeroporto e embarca sozinho para Nova York no Natal! Com o cartão de crédito do pai, ele se hospeda em um hotel de luxo — até reencontrar os mesmos dois bandidos atrapalhados.',
    poster: 'https://m.media-amazon.com/images/M/MV5BOGEyYzRmNzYtYzJjZi00ZjhlLWJiNDktYzZhNTgxMzc1NThlXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'guardioes-2012',
    imdbId: 'tt1446192',
    title: 'A Origem dos Guardiões',
    year: '2012',
    duration: '1h 37min',
    genre: 'Animação • Fantasia',
    rating: '7.2',
    isCartoon: true,
    synopsis:
      'Jack Frost se une ao Papai Noel, Coelhinho da Páscoa, Fada do Dente e Sandman para proteger a imaginação e os sonhos das crianças contra o temido Breu.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMTkzMjgwMDg1M15BMl5BanBnXkFtZTcwMTgzNTI1OA@@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'elf-2003',
    imdbId: 'tt0319343',
    title: 'Um Duende em Nova York',
    year: '2003',
    duration: '1h 37min',
    genre: 'Comédia • Família',
    rating: '7.1',
    isCartoon: false,
    synopsis:
      'Criado como um duende no Polo Norte, Buddy descobre que é humano e viaja até Nova York para encontrar seu pai biológico, espalhando espírito natalino por onde passa.',
    poster: 'https://m.media-amazon.com/images/M/MV5BNDQ0ZWE2NzgtNGNhMC00MDIwLWI1MjUtYjYxZGRiM2UyYTQzXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'barbie-cancao-natal-2008',
    imdbId: 'tt1314715',
    title: 'Barbie em A Canção de Natal',
    year: '2008',
    duration: '1h 16min',
    genre: 'Animação • Barbie',
    rating: '6.8',
    isCartoon: true,
    synopsis:
      'Eden Starling é uma cantora famosa da Londres vitoriana que odeia o Natal e obriga todos a trabalharem no feriado — até ser visitada por três espíritos mágicos do Natal que vão transformar seu coração.',
    poster: 'https://m.media-amazon.com/images/M/MV5BZDc5MzZmODQtNGU0NS00MDU0LWJjNGEtMDk2MGM5MTAyOTcyXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'barbie-natal-perfeito-2011',
    imdbId: 'tt2091240',
    title: 'Barbie: Um Natal Perfeito',
    year: '2011',
    duration: '1h 14min',
    genre: 'Animação • Barbie',
    rating: '6.5',
    isCartoon: true,
    synopsis:
      'Quando uma nevasca desvia o voo de Barbie e suas irmãs rumo a Nova York, elas acabam passando o feriado em uma pousada acolhedora e descobrem que o Natal perfeito é estar perto de quem se ama.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMWM5ZTIyZmQtODUyNS00ZjVhLTliZDgtZTQwM2EzZjJiZjk3XkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'scooby-doo-natal-2012',
    imdbId: 'tt3328510',
    title: 'Scooby-Doo! Natal Assombrado',
    year: '2012',
    duration: '22min',
    genre: 'Animação • Especial',
    rating: '7.0',
    isCartoon: true,
    synopsis:
      'Um boneco de neve sinistro aparece na parada de Natal para assombrar uma loja de brinquedos histórica, e a turma da Mistério S/A precisa desvendar o caso antes da noite de Natal!',
    poster: 'https://m.media-amazon.com/images/M/MV5BM2U1N2I2YWYtNTVkOS00NjNjLTliMzYtMTgxYmE5MWU5MDYxXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'madagascar-feliz-natal-2009',
    imdbId: 'tt1526300',
    title: 'Madagascar: Feliz Natal',
    year: '2009',
    duration: '22min',
    genre: 'Animação • Comédia',
    rating: '6.8',
    isCartoon: true,
    synopsis:
      'Quando o Papai Noel cai por acidente em Madagascar e perde a memória, Alex, Marty, Melman, Glória e os Pinguins assumem a missão maluca de entregar todos os presentes do mundo!',
    poster: 'https://m.media-amazon.com/images/M/MV5BYjZmMTNlZDctMDNjNS00YmU3LWJiMGItMWEzOTg2NWU0N2Y0XkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'olaf-frozen-2017',
    imdbId: 'tt5452780',
    title: 'Olaf: Em Uma Nova Aventura Congelante',
    year: '2017',
    duration: '21min',
    genre: 'Animação • Disney',
    rating: '5.8',
    isCartoon: true,
    synopsis:
      'Percebendo que Anna e Elsa não têm tradições natalinas de família, Olaf e a rena Sven saem de porta em porta por Arendelle para reunir as melhores tradições de Natal.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMzRlNWU1NjMtMTY3ZC00MmQxLTk0YWEtNzcxNzI3NjFhNDQzXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'tom-jerry-quebra-nozes-2007',
    imdbId: 'tt1114698',
    title: 'Tom e Jerry: Um Conto de Quebra-Nozes',
    year: '2007',
    duration: '49min',
    genre: 'Animação • Clássico',
    rating: '6.6',
    isCartoon: true,
    synopsis:
      'Numa noite mágica de Natal, Jerry entra em um teatro encantado onde os brinquedos ganham vida — até Tom e sua gangue de gatos invadirem o reino musical.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMjQxNTIxMjgxN15BMl5BanBnXkFtZTgwODg2NzAwNzE@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'kung-fu-panda-natal-2010',
    imdbId: 'tt1702433',
    title: 'Kung Fu Panda: Especial de Natal',
    year: '2010',
    duration: '26min',
    genre: 'Animação • DreamWorks',
    rating: '6.9',
    isCartoon: true,
    synopsis:
      'Po é escolhido para organizar o grande banquete de inverno no Palácio de Jade, mas fica dividido entre cumprir o dever oficial e celebrar a tradição de cozinhar macarrão com seu pai.',
    poster: 'https://m.media-amazon.com/images/M/MV5BYmIyM2Q1NDktNzg5OS00YzNiLWI1NzktZDJlODA4N2I1YWI1XkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'garfield-natal-1987',
    imdbId: 'tt0302596',
    title: 'O Natal do Garfield',
    year: '1987',
    duration: '24min',
    genre: 'Animação • Retrô',
    rating: '7.6',
    isCartoon: true,
    synopsis:
      'Jon leva Garfield e Odie para passar o Natal na fazenda da família. Entre muita lasanha, presentes e uma descoberta emocionante no celeiro, até o gato mais preguiçoso entra no clima natalino.',
    poster: 'https://m.media-amazon.com/images/M/MV5BOWM4ZjllMjktMWM3NS00YmM0LTk5NTktY2FhZDM3ZGY0ZGZjXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  }
];

// Recomendações especiais de desenhos natalinos extras (com capas oficiais IMDb/Amazon)
const RECOMMENDED_CARTOONS = [
  {
    id: 'rec-mickey-2-2004',
    imdbId: 'tt0424279',
    title: 'Aconteceu de Novo no Natal do Mickey',
    year: '2004',
    duration: '1h 08min',
    genre: 'Animação • Disney',
    rating: '6.4',
    isCartoon: true,
    synopsis:
      'A continuação perfeita para assistir depois do primeiro! Cinco novas histórias divertidas e fofas com Mickey, Minnie, Donald, Margarida, Pateta e Pluto celebrando o Natal.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMTVkZmEzZGYtZTllYy00NGNhLTlhZGQtNGM1MWY3ODQzNzZlXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: ''
  },
  {
    id: 'rec-operacao-presente-2011',
    imdbId: 'tt1430607',
    title: 'Operação Presente',
    year: '2011',
    duration: '1h 37min',
    genre: 'Animação • Comédia',
    rating: '7.1',
    isCartoon: true,
    synopsis:
      'Como o Papai Noel entrega bilhões de presentes em uma única noite? Com uma mega operação secreta! Mas quando um único presente é esquecido, Arthur — o filho mais desastrado do Noel — sai em uma missão maluca antes do amanhecer.',
    poster: 'https://m.media-amazon.com/images/M/MV5BNTczMjMwMTE2OV5BMl5BanBnXkFtZTcwNDU0NTAwNw@@._V1_UX600_.jpg',
    previewUrl: ''
  },
  {
    id: 'rec-shrek-2007',
    imdbId: 'tt0897387',
    title: 'Shrek Bate o Sino',
    year: '2007',
    duration: '28min',
    genre: 'Animação • Curta Comédia',
    rating: '6.5',
    isCartoon: true,
    synopsis:
      'Shrek só queria passar um Natal tranquilo no pântano com Fiona e os bebês, mas o Burro, o Gato de Botas e toda a turma invadem a casa para ensinar como se comemora o Natal de verdade.',
    poster: 'https://m.media-amazon.com/images/M/MV5BYzM4NzA2YzctNzBiNi00YjU0LWJkNjAtMzNjOWZkOGVmMDJiXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: ''
  },
  {
    id: 'rec-era-do-gelo-2011',
    imdbId: 'tt2100546',
    title: 'A Era do Gelo: Especial de Natal',
    year: '2011',
    duration: '26min',
    genre: 'Animação • Curta',
    rating: '6.5',
    isCartoon: true,
    synopsis:
      'Quando Sid acidentalmente quebra a pedra de Natal da família de Manny, ele parte com Crash, Eddie e Amora até o Polo Norte para pedir desculpas ao Papai Noel.',
    poster: 'https://m.media-amazon.com/images/M/MV5BOWE2NDFjZmItOGM3Mi00YjkyLTk1MGUtZWVkMDdiMjEwNzc1XkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: ''
  },
  {
    id: 'rec-pooh-natal-2002',
    imdbId: 'tt0324572',
    title: 'O Natal do Ursinho Pooh',
    year: '2002',
    duration: '1h 05min',
    genre: 'Animação • Fofo',
    rating: '6.9',
    isCartoon: true,
    synopsis:
      'Pooh, Leitão, Tigrão e Bisonho celebram o Natal e o Ano Novo no Bosque dos Cem Acres em uma animação super acolhedora e nostálgica.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMDVjZjFiZDAtMGRmZS00MzdkLTkwZTgtNWRjMjNkNTQxYTJkXkEyXkFqcGc@._V1_UX600_.jpg',
    previewUrl: ''
  },
  {
    id: 'rec-estrela-belem-2017',
    imdbId: 'tt4587656',
    title: 'A Estrela de Belém',
    year: '2017',
    duration: '1h 26min',
    genre: 'Animação • Família',
    rating: '6.3',
    isCartoon: true,
    synopsis:
      'Um burrinho corajoso chamado Bo sonha com uma vida além do moinho da vila e acaba embarcando em uma aventura inesquecível com seus amigos animais seguindo uma estrela brilhante.',
    poster: 'https://m.media-amazon.com/images/M/MV5BMTU4MDQ4NTM2N15BMl5BanBnXkFtZTgwNDM1NTIzMzI@._V1_UX600_.jpg',
    previewUrl: ''
  }
];

// Cardápio Inicial
const DEFAULT_MENU_COURSES = [
  {
    id: 'carbonara',
    type: 'Prato Principal',
    typeClass: 'tag-main',
    title: 'Macarrão Carbonara',
    photo: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=900&q=80',
    time: '25 min',
    vibe: 'Jantar Romântico',
    description:
      'Massa al dente envolvida em um creme aveludado de gemas e queijo curado, bacon/guanciale douradinho e bastante pimenta-do-reino moída na hora. Conforto puro para o nosso Natal!',
    ingredients: [
      { id: 'c1', text: 'Espaguete (massa de grano duro)', checked: false },
      { id: 'c2', text: 'Bacon em cubos ou Guanciale', checked: false },
      { id: 'c3', text: 'Gemas de ovos frescos', checked: false },
      { id: 'c4', text: 'Queijo Parmesão ou Pecorino ralado na hora', checked: false },
      { id: 'c5', text: 'Pimenta-do-reino preta moída e sal', checked: false }
    ]
  },
  {
    id: 'paleta-tigela',
    type: 'Sobremesa Oficial',
    typeClass: 'tag-dessert',
    title: 'Paleta de Tigela',
    photo: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80',
    time: 'Super Gelada',
    vibe: 'Doce da Noite',
    description:
      'Nossa sobremesa especial na tigela para dividir juntinhos durante o filme! Cremosa, refrescante e com coberturas deliciosas para fechar o jantar com chave de ouro.',
    ingredients: [
      { id: 'p1', text: 'Paletas / base cremosa favorita do casal', checked: false },
      { id: 'p2', text: 'Calda especial (chocolate, leite condensado ou frutas)', checked: false },
      { id: 'p3', text: 'Morangos ou frutas picadas frescas', checked: false },
      { id: 'p4', text: 'Toppings crocantes (granulado, biscoito ou castanhas)', checked: false }
    ]
  }
];

const DEFAULT_MENU_EXTRAS = [
  { id: 'e1', text: 'M&M\'s verdes e vermelhos (a cara do Natal M&M!)', checked: false },
  { id: 'e2', text: 'Vinho suave, espumante ou suco de uva integral bem gelado', checked: false },
  { id: 'e3', text: 'Pipoca de cinema quentinha para a maratona de desenhos', checked: false },
  { id: 'e4', text: 'Chocolate quente cremoso com marshmallow (estilo Expresso Polar)', checked: false }
];

const DEFAULT_ACTIVITIES = [
  {
    id: 'a1',
    emoji: '🍝',
    title: 'Cozinhar o Carbonara a dois ouvindo playlist de Natal',
    desc: 'Colocar músicas natalinas clássicas + trilha do Grinch enquanto preparam o jantar juntos.',
    done: false
  },
  {
    id: 'a2',
    emoji: '🏕️',
    title: 'Montar a "Toca do Grinch" na sala',
    desc: 'Vários cobertores, almofadas, luzinha pisca-pisca e tudo bem aconchegante para a maratona.',
    done: false
  },
  {
    id: 'a3',
    emoji: '🧦',
    title: 'Dress code verde & vermelho',
    desc: 'Pijamas, camisetas ou meias natalinas combinando no clima do Natal M&M.',
    done: false
  },
  {
    id: 'a4',
    emoji: '💌',
    title: 'Troca de cartinhas "Coração 3x Maior"',
    desc: 'Cada um escreve 3 momentos de 2026 que fizeram o coração crescer ao lado do outro.',
    done: false
  },
  {
    id: 'a5',
    emoji: '📸',
    title: 'Mini ensaio de fotos fazendo careta do Grinch',
    desc: 'Tirar fotos fofas e engraçadas juntos para guardar de lembrança do nosso Natal.',
    done: false
  },
  {
    id: 'a6',
    emoji: '🏆',
    title: 'Eleger o Filme Campeão do Natal M&M',
    desc: 'Dar a Nota M&M (corações) em cada filme assistido e decidir qual entra para a tradição anual.',
    done: false
  }
];

const DEFAULT_KITCHEN_STEPS = [
  { id: 'k1', text: '1. Colocar água com sal para ferver e cozinhar o espaguete al dente (8 min).', done: false },
  { id: 'k2', text: '2. Dourar o bacon/guanciale em fogo médio até ficar crocante e desligar o fogo.', done: false },
  { id: 'k3', text: '3. Misturar as gemas com queijo ralado e bastante pimenta-do-reino até virar uma pastinha.', done: false },
  { id: 'k4', text: '4. Transferir a massa quente para a frigideira (fogo desligado!) com 1 concha da água do cozimento.', done: false },
  { id: 'k5', text: '5. Envolver o creme de gemas mexendo rápido até ficar cremoso, servir e preparar a Paleta de Tigela!', done: false }
];

const BINGO_POOL = [
  { emoji: '❄️', text: 'Começa a nevar na hora mais mágica' },
  { emoji: '🎵', text: 'Personagem começa a cantar do nada' },
  { emoji: '🎅', text: 'Papai Noel entra em apuros' },
  { emoji: '💚', text: 'O Grinch faz uma careta icônica' },
  { emoji: '☕', text: 'Aparece chocolate quente ou biscoitos' },
  { emoji: '🎁', text: 'Alguém tenta estragar ou roubar o Natal' },
  { emoji: '🐶', text: 'Animal fofo rouba a cena' },
  { emoji: '✨', text: 'A estrela da árvore brilha forte' },
  { emoji: '🛷', text: 'Trenó voando ou quase caindo' },
  { emoji: '😭', text: 'Cena fofa que aquece o coração' },
  { emoji: '🔔', text: 'Toca sininho de Natal na trilha' },
  { emoji: '🏠', text: 'Casa super decorada com pisca-pisca' },
  { emoji: '😂', text: 'Armadilha ou tombo hilário' },
  { emoji: '❤️', text: 'Mensagem sobre o verdadeiro sentido do Natal' },
  { emoji: '🎄', text: 'Árvore de Natal gigante ou toda torta' },
  { emoji: '🧣', text: 'Todo mundo usando gorro ou cachecol' }
];

function generateBingoBoard() {
  const shuffled = [...BINGO_POOL].sort(() => Math.random() - 0.5).slice(0, 8);
  const cells = [];
  let idx = 0;
  for (let i = 0; i < 9; i++) {
    if (i === 4) {
      cells.push({ emoji: '🎄', text: 'Natal M&M (Grátis)', marked: true, free: true });
    } else {
      cells.push({ ...shuffled[idx++], marked: false, free: false });
    }
  }
  return cells;
}

const DEFAULT_SHOPPING_LIST = [
  { id: 's1', name: 'Espaguete (massa de grano duro)', qty: '1 pct', category: 'Jantar Carbonara', addedBy: 'him', bought: false, boughtBy: '' },
  { id: 's2', name: 'Bacon em cubos ou Guanciale', qty: '300g', category: 'Jantar Carbonara', addedBy: 'him', bought: false, boughtBy: '' },
  { id: 's3', name: 'Ovos frescos (para as gemas)', qty: '1 dz', category: 'Jantar Carbonara', addedBy: 'her', bought: false, boughtBy: '' },
  { id: 's4', name: 'Queijo Parmesão ou Pecorino', qty: '200g', category: 'Jantar Carbonara', addedBy: 'him', bought: false, boughtBy: '' },
  { id: 's5', name: 'Paletas / Sorvete para Paleta de Tigela', qty: '1 cx', category: 'Sobremesa Paleta', addedBy: 'her', bought: false, boughtBy: '' },
  { id: 's6', name: 'Morangos + Leite Condensado / Calda', qty: '1 bdj', category: 'Sobremesa Paleta', addedBy: 'her', bought: false, boughtBy: '' },
  { id: 's7', name: "M&M's verdes e vermelhos", qty: '2 pct', category: 'Bebidas & Petiscos', addedBy: 'him', bought: false, boughtBy: '' },
  { id: 's8', name: 'Vinho, espumante ou suco de uva integral', qty: '1 garrafa', category: 'Bebidas & Petiscos', addedBy: 'her', bought: false, boughtBy: '' }
];

const USER_STORAGE_KEY = 'natal_mm_user_v1';

// ==========================================================================
// Estado da Aplicação + Sincronização Neon Postgres (/api/state)
// ==========================================================================
let state = loadState();
let currentUser = localStorage.getItem(USER_STORAGE_KEY) || null; // 'him' | 'her'
let currentFilter = 'all';
let shoppingFilter = 'all';
let bingoViewMode = 'mine'; // 'mine' | 'other'
let activeModalMovieId = null;
let snowEnabled = true;
let cloudSaveTimer = null;
let deferredInstallPrompt = null;
let isSyncingFromCloud = false;

function getProfileName(who) {
  const names = state.profiles || { him: 'Matheus', her: 'Manu' };
  return who === 'her' ? (names.her || 'Manu') : (names.him || 'Matheus');
}

function getProfileEmoji(who) {
  return who === 'her' ? '❤️' : '💚';
}

function getActiveUser() {
  return currentUser === 'her' ? 'her' : 'him';
}

function normalizeState(rawObj) {
  const parsed = rawObj || {};
  let movies = Array.isArray(parsed.movies) && parsed.movies.length
    ? parsed.movies.map((m) => {
        const def = DEFAULT_MOVIES.find((d) => d.id === m.id);
        const poster = def && (!m.poster || !m.poster.startsWith('http')) ? def.poster : m.poster;
        return {
          ...m,
          poster,
          imdbId: m.imdbId || def?.imdbId || '',
          himRating: Number(m.himRating ?? m.coupleRating ?? 0),
          herRating: Number(m.herRating ?? 0)
        };
      })
    : structuredClone(DEFAULT_MOVIES).map((m) => ({ ...m, himRating: 0, herRating: 0 }));

  // Adiciona novos filmes da lista padrão se ainda não existirem (sem perder os que já foram marcados)
  if (!parsed.catalogVersion || parsed.catalogVersion < 4) {
    const g2018 = movies.find((m) => m.id === 'grinch-2018');
    if (g2018 && g2018.title === 'O Grinch') {
      g2018.title = 'O Grinch (Animação)';
    }
    for (const def of DEFAULT_MOVIES) {
      const exists = movies.some(
        (m) => m.id === def.id || m.title.toLowerCase() === def.title.toLowerCase()
      );
      if (!exists) {
        if (def.id === 'grinch-2000') {
          movies.unshift({ ...structuredClone(def), himRating: 0, herRating: 0 });
        } else {
          movies.push({ ...structuredClone(def), himRating: 0, herRating: 0 });
        }
      }
    }
  }

  const existingBoards = parsed.bingoBoards && typeof parsed.bingoBoards === 'object' ? parsed.bingoBoards : {};
  const himBoard = Array.isArray(existingBoards.him) && existingBoards.him.length === 9
    ? existingBoards.him
    : (Array.isArray(parsed.bingoCells) && parsed.bingoCells.length === 9 ? parsed.bingoCells : generateBingoBoard());
  const herBoard = Array.isArray(existingBoards.her) && existingBoards.her.length === 9
    ? existingBoards.her
    : generateBingoBoard();

  return {
    catalogVersion: 4,
    profiles: {
      him: parsed.profiles?.him || 'Matheus',
      her: parsed.profiles?.her || 'Manu'
    },
    movies,
    courses: Array.isArray(parsed.courses) && parsed.courses.length ? parsed.courses : structuredClone(DEFAULT_MENU_COURSES),
    extras: Array.isArray(parsed.extras) ? parsed.extras : structuredClone(DEFAULT_MENU_EXTRAS),
    activities: Array.isArray(parsed.activities) ? parsed.activities : structuredClone(DEFAULT_ACTIVITIES),
    kitchenSteps: Array.isArray(parsed.kitchenSteps) && parsed.kitchenSteps.length ? parsed.kitchenSteps : structuredClone(DEFAULT_KITCHEN_STEPS),
    paletaFlavor: typeof parsed.paletaFlavor === 'string' ? parsed.paletaFlavor : '',
    bingoBoards: { him: himBoard, her: herBoard },
    bingoWinner: parsed.bingoWinner || null,
    shoppingList: Array.isArray(parsed.shoppingList) ? parsed.shoppingList : structuredClone(DEFAULT_SHOPPING_LIST),
    recommendedPosters: parsed.recommendedPosters || {}
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (err) {
    console.warn('Erro ao carregar localStorage:', err);
  }
  return normalizeState(null);
}

function setSyncStatus(mode, label) {
  const pill = document.getElementById('sync-pill');
  const lbl = document.getElementById('sync-label');
  if (!pill || !lbl) return;
  pill.classList.remove('synced', 'offline');
  if (mode === 'synced') pill.classList.add('synced');
  if (mode === 'offline') pill.classList.add('offline');
  lbl.textContent = label;
}

function canUseCloudApi() {
  return window.location.protocol === 'http:' || window.location.protocol === 'https:';
}

function saveState(skipCloud = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Erro ao salvar localStorage:', err);
  }
  if (!skipCloud && canUseCloudApi()) {
    scheduleCloudSave();
  }
}

async function patchCloud(patch) {
  saveState(true);
  if (!canUseCloudApi()) return;
  try {
    const res = await fetch('/api/state', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patch, fallbackState: state })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.ok && data.state) {
      state = normalizeState(data.state);
      saveState(true);
      renderAll();
    }
  } catch (err) {
    console.warn('Patch Neon falhou, usando fallback local:', err);
  }
}

function scheduleCloudSave() {
  setSyncStatus('saving', 'Salvando...');
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(async () => {
    try {
      const res = await fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSyncStatus('synced', 'Neon ✓');
    } catch (err) {
      console.warn('Sync Neon indisponivel:', err);
      setSyncStatus('offline', 'Local');
    }
  }, 450);
}

async function syncFromCloud(silent = false) {
  if (!canUseCloudApi() || isSyncingFromCloud) {
    if (!canUseCloudApi()) setSyncStatus('offline', 'Local');
    return;
  }
  isSyncingFromCloud = true;
  if (!silent) setSyncStatus('saving', 'Sincronizando...');
  try {
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data?.ok && data.state) {
      const prevWinner = state.bingoWinner?.who || null;
      state = normalizeState(data.state);
      saveState(true);
      renderAll();
      setSyncStatus('synced', 'Neon ✓');

      if (!prevWinner && state.bingoWinner && state.bingoWinner.who !== getActiveUser()) {
        playKitchenBeep();
        showToast(`🏆 ${state.bingoWinner.name} acabou de fazer BINGO! 🎉`);
      }
    } else if (data?.ok && data.state === null) {
      scheduleCloudSave();
    }
  } catch (err) {
    if (!silent) console.warn('Nao foi possivel carregar do Neon:', err);
    setSyncStatus('offline', 'Local');
  } finally {
    isSyncingFromCloud = false;
  }
}

// ==========================================================================
// Utilitários
// ==========================================================================
function formatDuration(ms) {
  if (!ms || Number.isNaN(ms)) return 'Filme';
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m}min`;
  return `${h}h ${String(m).padStart(2, '0')}min`;
}

function guessRating(title) {
  const key = String(title || '').toLowerCase().trim();
  for (const [k, v] of Object.entries(KNOWN_RATINGS)) {
    if (key.includes(k)) return v;
  }
  return '7.5';
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 3000);
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

// ==========================================================================
// Integração com API de Filmes (IMDb Suggest JSONP + Wikipedia PT-BR Sinopse)
// Funciona 100% no navegador (file://, localhost e Netlify) sem erro de CORS!
// ==========================================================================
function searchImdbJsonp(term) {
  return new Promise((resolve, reject) => {
    const slug = String(term || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40);

    if (!slug) {
      resolve([]);
      return;
    }

    const firstChar = slug[0];
    const callbackName = `imdb$${slug}`;
    const url = `https://sg.media-imdb.com/suggests/${firstChar}/${slug}.json`;

    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) script.parentNode.removeChild(script);
      try {
        delete window[callbackName];
      } catch (_) {
        window[callbackName] = undefined;
      }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Timeout na busca do IMDb'));
    }, 9000);

    window[callbackName] = (data) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(Array.isArray(data?.d) ? data.d : []);
    };

    script.src = url;
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      reject(new Error('Falha ao consultar API do IMDb'));
    };

    document.head.appendChild(script);
  });
}

// Busca sinopse em português na Wikipedia (CORS aberto com origin=*)
async function fetchWikiSynopsisPt(title) {
  try {
    const searchUrl = `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      title + ' filme'
    )}&srlimit=1&format=json&origin=*`;
    const sRes = await fetch(searchUrl);
    const sData = await sRes.json();
    const first = sData?.query?.search?.[0];
    if (!first) return '';

    const extractUrl = `https://pt.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&pageids=${first.pageid}&format=json&origin=*`;
    const eRes = await fetch(extractUrl);
    const eData = await eRes.json();
    const page = eData?.query?.pages?.[first.pageid];
    const text = (page?.extract || '').trim();
    if (!text) return '';
    return text.length > 420 ? `${text.slice(0, 417).trim()}...` : text;
  } catch (_) {
    return '';
  }
}

// Extrai título em português do Brasil do início do resumo da Wikipedia PT-BR
function extractBrazilianTitle(wikiTitle, extract, wdLabelPt) {
  const cleanWiki = String(wikiTitle || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const txt = String(extract || '').trim();

  // Caso 1: "... (bra: A Princesa e a Plebeia ..." ou "(BR: ..."
  const brMatch = txt.match(/\((?:bra|br)\s*:\s*([^;)\n]+)/i);
  if (brMatch && brMatch[1]) {
    return brMatch[1].replace(/["'“”]/g, '').trim();
  }

  // Caso 2: "A Princesa e a Plebeia (em inglês: ..." ou "(no original..."
  const leadMatch = txt.match(/^([^(\n]{2,75}?)\s*\((?:em inglês|no original|título original|bra|prt)/i);
  if (leadMatch && leadMatch[1]) {
    return leadMatch[1].replace(/["'“”]/g, '').trim();
  }

  return wdLabelPt || cleanWiki;
}

// Busca filmes em PORTUGUÊS via Wikipedia PT-BR + Wikidata + Capas oficiais do IMDb
async function searchPortugueseMovies(term, limit = 6) {
  const searchUrl = `https://pt.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    term + ' filme'
  )}&gsrlimit=8&prop=pageprops|extracts|pageimages&ppprop=wikibase_item&pithumbsize=500&exintro=1&explaintext=1&exchars=320&format=json&origin=*`;

  const wRes = await fetch(searchUrl);
  const wData = await wRes.json();
  const pagesObj = wData?.query?.pages;
  if (!pagesObj) return [];

  const pages = Object.values(pagesObj)
    .sort((a, b) => (a.index || 99) - (b.index || 99))
    .filter((p) => p?.pageprops?.wikibase_item);

  if (!pages.length) return [];

  const qIds = pages.map((p) => p.pageprops.wikibase_item).slice(0, 8);
  const wdUrl = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${encodeURIComponent(
    qIds.join('|')
  )}&props=labels|claims&languages=pt-br|pt|en&format=json&origin=*`;

  const wdRes = await fetch(wdUrl);
  const wdData = await wdRes.json();
  const entities = wdData?.entities || {};

  // Mantém apenas itens que têm ID do IMDb começando com "tt" (filmes, especiais e séries)
  const moviePages = pages
    .map((page) => {
      const qid = page.pageprops.wikibase_item;
      const ent = entities[qid];
      const imdbId = ent?.claims?.P345?.[0]?.mainsnak?.datavalue?.value || '';
      if (!imdbId || !imdbId.startsWith('tt')) return null;

      const wdPt = ent?.labels?.['pt-br']?.value || ent?.labels?.pt?.value || '';
      const pubTime = ent?.claims?.P577?.[0]?.mainsnak?.datavalue?.value?.time || '';
      const yearMatch = pubTime.match(/(\d{4})/);
      const year = yearMatch ? yearMatch[1] : '';
      const ptTitle = extractBrazilianTitle(page.title, page.extract, wdPt);

      return {
        imdbId,
        title: ptTitle,
        year,
        extract: (page.extract || '').trim(),
        wikiThumb: page.thumbnail?.source || ''
      };
    })
    .filter(Boolean)
    .slice(0, limit);

  if (!moviePages.length) return [];

  // Puxa capas oficiais em alta resolução do IMDb pelo ID (tt...) em paralelo
  const enriched = await Promise.all(
    moviePages.map(async (mp) => {
      let poster = mp.wikiThumb || createFallbackPoster(mp.title);
      let year = mp.year || 'Natal';
      let typeLabel = 'Filme';

      try {
        const imdbRows = await searchImdbJsonp(mp.imdbId);
        const hit = imdbRows.find((r) => r.id === mp.imdbId) || imdbRows[0];
        if (hit) {
          const rawImg = Array.isArray(hit.i) ? hit.i[0] : hit.i?.imageUrl;
          if (rawImg) poster = rawImg.replace(/\._V1_\.jpg$/i, '._V1_UX600_.jpg');
          if (!mp.year && hit.y) year = String(hit.y);
          if (hit.qid === 'tvSeries' || hit.qid === 'tvMiniSeries') typeLabel = 'Série';
          else if (hit.qid === 'tvSpecial') typeLabel = 'Especial';
        }
      } catch (_) {}

      const isCartoon = /anim|desenho|barbie|scooby|disney|pixar|shrek|grinch|mickey|frozen|klaus|charlie brown|garfield|tom e jerry/i.test(
        `${mp.title} ${mp.extract}`
      );

      return {
        id: `imdb-${mp.imdbId}`,
        imdbId: mp.imdbId,
        title: mp.title,
        year,
        duration: typeLabel,
        genre: isCartoon ? 'Animação' : typeLabel,
        rating: guessRating(mp.title),
        isCartoon,
        synopsis: mp.extract || 'Adicionado para a Maratona Natal M&M!',
        poster,
        previewUrl: '',
        watched: false,
        favorite: false,
        coupleRating: 0
      };
    })
  );

  return enriched;
}

async function fetchMoviesFromApi(term, limit = 6) {
  // 1. Tenta busca em Português (Wikipedia PT-BR + Wikidata + Capas oficiais)
  try {
    const ptResults = await searchPortugueseMovies(term, limit);
    if (ptResults.length > 0) return ptResults;
  } catch (err) {
    console.warn('Busca PT-BR falhou, usando busca global:', err);
  }

  // 2. Fallback: busca direta por título original
  const raw = await searchImdbJsonp(term);
  const valid = raw
    .filter((item) => item && typeof item.id === 'string' && item.id.startsWith('tt'))
    .slice(0, limit);

  return valid.map((item) => {
    const rawImg = Array.isArray(item.i) ? item.i[0] : item.i?.imageUrl;
    const poster = rawImg
      ? rawImg.replace(/\._V1_\.jpg$/i, '._V1_UX600_.jpg')
      : createFallbackPoster(item.l);
    const year = item.y ? String(item.y) : 'Natal';
    const typeLabel =
      item.qid === 'tvSeries' || item.qid === 'tvMiniSeries'
        ? 'Série'
        : item.qid === 'tvSpecial'
        ? 'Especial de TV'
        : 'Filme';
    const cast = item.s ? `Elenco: ${item.s}.` : '';
    const isCartoon = /anim|disney|pixar|shrek|grinch|mickey|frozen|klaus|charlie brown/i.test(
      `${item.l} ${item.s || ''}`
    );

    return {
      id: `imdb-${item.id}`,
      imdbId: item.id,
      title: item.l || 'Sem título',
      year,
      duration: typeLabel,
      genre: isCartoon ? 'Animação' : typeLabel,
      rating: guessRating(item.l),
      isCartoon,
      synopsis: `${cast ? cast + ' ' : ''}Adicionado para a Maratona Natal M&M!`,
      poster,
      previewUrl: '',
      watched: false,
      favorite: false,
      coupleRating: 0
    };
  });
}

async function hydrateDefaultPosters() {
  // Os filmes e desenhos iniciais já possuem capas oficiais do IMDb pré-configuradas
  saveState();
}

// ==========================================================================
// Navegação entre Views (App Mobile & Desktop)
// ==========================================================================
function switchView(viewName) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === viewName);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================================================
// Contagem Regressiva para o Natal
// ==========================================================================
function updateCountdown() {
  const now = new Date();
  let year = now.getFullYear();
  let christmas = new Date(year, 11, 25, 0, 0, 0);

  const heading = document.getElementById('countdown-heading');

  // Se já for dia 25 de dezembro
  if (now.getMonth() === 11 && now.getDate() === 25) {
    if (heading) heading.textContent = '🎄 É NATAL! Feliz Natal M&M! ❤️';
    setCd('00', '00', '00', '00');
    return;
  }

  if (now > christmas) {
    christmas = new Date(year + 1, 11, 25, 0, 0, 0);
  }

  const diff = christmas - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  if (heading) heading.textContent = `Faltam para o Natal ${christmas.getFullYear()}`;
  setCd(
    String(days).padStart(2, '0'),
    String(hours).padStart(2, '0'),
    String(mins).padStart(2, '0'),
    String(secs).padStart(2, '0')
  );
}

function setCd(d, h, m, s) {
  const elD = document.getElementById('cd-days');
  const elH = document.getElementById('cd-hours');
  const elM = document.getElementById('cd-mins');
  const elS = document.getElementById('cd-secs');
  if (elD) elD.textContent = d;
  if (elH) elH.textContent = h;
  if (elM) elM.textContent = m;
  if (elS) elS.textContent = s;
}

// ==========================================================================
// Dashboard: Coração do Grinch & Estatísticas
// ==========================================================================
function updateDashboardStats() {
  const totalMovies = state.movies.length;
  const watchedMovies = state.movies.filter((m) => m.watched).length;

  const allIngredients = [
    ...state.courses.flatMap((c) => c.ingredients),
    ...state.extras
  ];
  const checkedIngredients = allIngredients.filter((i) => i.checked).length;
  const menuPct = allIngredients.length
    ? Math.round((checkedIngredients / allIngredients.length) * 100)
    : 0;

  const totalActivities = state.activities.length;
  const doneActivities = state.activities.filter((a) => a.done).length;

  document.getElementById('stat-movies').textContent = `${watchedMovies}/${totalMovies}`;
  document.getElementById('stat-menu').textContent = `${menuPct}%`;
  document.getElementById('stat-ideas').textContent = `${doneActivities}/${totalActivities}`;

  // Progresso geral do Coração do Grinch
  const movieScore = totalMovies ? watchedMovies / totalMovies : 0;
  const menuScore = allIngredients.length ? checkedIngredients / allIngredients.length : 0;
  const actScore = totalActivities ? doneActivities / totalActivities : 0;
  const overall = Math.round(((movieScore + menuScore + actScore) / 3) * 100);

  const bar = document.getElementById('grinch-progress-bar');
  const fill = document.getElementById('grinch-progress-fill');
  const badge = document.getElementById('grinch-heart-badge');
  const msg = document.getElementById('grinch-heart-msg');

  if (bar) bar.setAttribute('aria-valuenow', String(overall));
  if (fill) fill.style.width = `${overall}%`;

  if (overall >= 80) {
    badge.textContent = 'Tamanho 3x ❤️❤️❤️';
    msg.textContent = 'O coração do Grinch cresceu 3 tamanhos! O Natal M&M está oficialmente lendário!';
  } else if (overall >= 40) {
    badge.textContent = 'Tamanho 2x ❤️❤️';
    msg.textContent = 'O clima natalino já tomou conta! Continuem curtindo o cardápio e a maratona.';
  } else {
    badge.textContent = 'Tamanho 1x ❤️';
    msg.textContent = 'Marquem filmes assistidos, ingredientes prontos e atividades concluídas para fazer o coração crescer 3 tamanhos!';
  }
}

// ==========================================================================
// Roleta de Filme da Noite
// ==========================================================================
function spinMovieRoulette() {
  const pool = state.movies.filter((m) => !m.watched);
  const candidates = pool.length ? pool : state.movies;
  if (!candidates.length) {
    showToast('Adicione filmes primeiro para sortear!');
    return;
  }

  const display = document.getElementById('roulette-result');
  const btn = document.getElementById('btn-spin-movie');
  btn.disabled = true;

  let ticks = 0;
  const interval = setInterval(() => {
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const posterSrc = pick.poster || createFallbackPoster(pick.title);
    display.innerHTML = `
      <img src="${posterSrc}" alt="${pick.title}" class="roulette-poster-img" />
      <div>
        <p class="roulette-title">${pick.title}</p>
        <p class="roulette-sub">Sorteando... ${pick.year} • ⭐ ${pick.rating}</p>
      </div>
    `;
    ticks++;
    if (ticks >= 10) {
      clearInterval(interval);
      btn.disabled = false;
      const winner = candidates[Math.floor(Math.random() * candidates.length)];
      const winnerPoster = winner.poster || createFallbackPoster(winner.title);
      display.innerHTML = `
        <img src="${winnerPoster}" alt="${winner.title}" class="roulette-poster-img" />
        <div>
          <p class="roulette-title">🎄 ${winner.title}</p>
          <p class="roulette-sub">${winner.year} • ${winner.duration} • ⭐ ${winner.rating}</p>
          <button type="button" class="roulette-open-link" id="open-roulette-winner">
            Ver capa, nota e sinopse →
          </button>
        </div>
      `;
      document.getElementById('open-roulette-winner')?.addEventListener('click', () => {
        openMovieModal(winner.id);
      });
      showToast(`Filme sorteado: ${winner.title}! 🎬`);
    }
  }, 85);
}

// ==========================================================================
// Renderização: Lista de Filmes
// ==========================================================================
function renderMovies() {
  const grid = document.getElementById('movies-grid');
  if (!grid) return;

  const allCount = state.movies.length;
  const watchedCount = state.movies.filter((m) => m.watched).length;
  const unwatchedCount = allCount - watchedCount;
  const favCount = state.movies.filter((m) => m.favorite).length;

  document.getElementById('count-all').textContent = allCount;
  document.getElementById('count-unwatched').textContent = unwatchedCount;
  document.getElementById('count-watched').textContent = watchedCount;
  document.getElementById('count-fav').textContent = favCount;

  const filtered = state.movies.filter((m) => {
    if (currentFilter === 'watched') return m.watched;
    if (currentFilter === 'unwatched') return !m.watched;
    if (currentFilter === 'favorite') return m.favorite;
    return true;
  });

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>Nenhum filme encontrado neste filtro ainda. 🎬</p>
      </div>
    `;
    updateDashboardStats();
    return;
  }

  grid.innerHTML = filtered
    .map((movie) => {
      const posterSrc = movie.poster || createFallbackPoster(movie.title);
      return `
        <article class="movie-card" data-movie-id="${movie.id}" tabindex="0" role="button" aria-label="Abrir detalhes de ${movie.title}">
          <div class="movie-poster-wrap">
            <img src="${posterSrc}" alt="Capa de ${movie.title}" loading="lazy" referrerpolicy="no-referrer" />
            <div class="poster-badges">
              <span class="rating-badge">⭐ ${movie.rating}</span>
              <div class="status-icons">
                ${movie.watched ? '<span class="mini-status-pill watched" title="Assistido">✓</span>' : ''}
                ${movie.favorite ? '<span class="mini-status-pill fav" title="Favorito">♥</span>' : ''}
              </div>
            </div>
          </div>
          <div class="movie-card-body">
            <h3 class="movie-card-title">${movie.title}</h3>
            <p class="movie-card-meta">${movie.year} • ${movie.duration}</p>
            <div class="movie-card-rate-cta">
              <span class="rate-pill-btn ${(movie.himRating || movie.herRating) ? 'is-rated' : ''}">
                ${(movie.himRating || movie.herRating)
                  ? `💚 ${movie.himRating || '-'} • ❤️ ${movie.herRating || '-'}`
                  : '⭐ Avaliar M vs M'}
              </span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.movie-card').forEach((card) => {
    const open = () => openMovieModal(card.dataset.movieId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  updateDashboardStats();
}

// ==========================================================================
// Busca de Filmes com Sugestões ao Vivo (Autocomplete)
// ==========================================================================
let liveSearchTimer = null;
let liveSearchSeq = 0;

async function handleApiSearch(term) {
  const statusEl = document.getElementById('api-search-status');
  const resultsEl = document.getElementById('api-search-results');
  const query = term.trim();

  if (!query) {
    statusEl.classList.add('hidden');
    resultsEl.classList.add('hidden');
    return;
  }

  const reqId = ++liveSearchSeq;
  statusEl.classList.remove('hidden');
  statusEl.innerHTML = `<span>🔎 Procurando "<strong>${query}</strong>"...</span>`;

  try {
    const results = await fetchMoviesFromApi(query, 6);
    if (reqId !== liveSearchSeq) return; // Ignora resposta antiga se o usuário continuou digitando

    if (!results.length) {
      resultsEl.classList.add('hidden');
      statusEl.innerHTML = `
        <span>Nenhum filme encontrado para "<strong>${query}</strong>".</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="chip" id="quick-manual-add">+ Adicionar "${query}" manualmente</button>
          <button type="button" class="chip" id="clear-api-results">Fechar</button>
        </div>
      `;
      document.getElementById('clear-api-results')?.addEventListener('click', clearApiResults);
      document.getElementById('quick-manual-add')?.addEventListener('click', () => {
        addMovieToList({
          id: `manual-${Date.now()}`,
          title: query,
          year: 'Natal',
          duration: 'Filme',
          genre: 'Adicionado pelo Casal',
          rating: '8.0',
          isCartoon: true,
          synopsis: `Adicionado manualmente por ${getProfileName(getActiveUser())} ${getProfileEmoji(getActiveUser())} para a Maratona Natal M&M!`,
          poster: createFallbackPoster(query),
          previewUrl: ''
        });
        clearApiResults();
      });
      return;
    }

    statusEl.innerHTML = `
      <span>Sugestões para "<strong>${query}</strong>" (${results.length}):</span>
      <button type="button" class="chip" id="clear-api-results">Limpar</button>
    `;
    document.getElementById('clear-api-results')?.addEventListener('click', clearApiResults);

    resultsEl.classList.remove('hidden');
    resultsEl.innerHTML = results
      .map((movie, idx) => {
        const alreadyAdded = state.movies.some(
          (m) => m.id === movie.id || m.title.toLowerCase() === movie.title.toLowerCase()
        );
        return `
          <div class="api-result-item">
            <img src="${movie.poster}" alt="${movie.title}" class="api-result-poster" referrerpolicy="no-referrer" />
            <div class="api-result-info">
              <h4>${movie.title}</h4>
              <p>${movie.year} • ${movie.duration} • ⭐ ${movie.rating}</p>
              <button
                type="button"
                class="btn btn-sm ${alreadyAdded ? 'btn-secondary' : 'btn-primary'}"
                data-add-api-idx="${idx}"
                ${alreadyAdded ? 'disabled' : ''}
              >
                ${alreadyAdded ? '✓ Já na Lista' : '+ Adicionar à Lista'}
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    resultsEl.querySelectorAll('[data-add-api-idx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const movie = results[Number(btn.dataset.addApiIdx)];
        if (!movie) return;
        addMovieToList(movie);
        btn.textContent = '✓ Já na Lista';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
        btn.disabled = true;

        // Enriquecer sinopse em PT-BR via Wikipedia em segundo plano
        const ptSynopsis = await fetchWikiSynopsisPt(movie.title);
        if (ptSynopsis) {
          const saved = state.movies.find((m) => m.id === movie.id);
          if (saved) {
            saved.synopsis = ptSynopsis;
            saveState();
          }
        }
      });
    });
  } catch (err) {
    if (reqId !== liveSearchSeq) return;
    console.error(err);
    statusEl.innerHTML = `
      <span>Não foi possível buscar agora. Verifique sua conexão e tente novamente.</span>
      <button type="button" class="chip" id="clear-api-results">Fechar</button>
    `;
    document.getElementById('clear-api-results')?.addEventListener('click', clearApiResults);
  }
}

function clearApiResults() {
  document.getElementById('api-search-status').classList.add('hidden');
  document.getElementById('api-search-results').classList.add('hidden');
  document.getElementById('movie-search-input').value = '';
}

function addMovieToList(movie) {
  const exists = state.movies.some(
    (m) => m.id === movie.id || m.title.toLowerCase() === movie.title.toLowerCase()
  );
  if (exists) {
    showToast('Esse filme já está na nossa maratona! 🎄');
    return;
  }
  state.movies.unshift({
    ...movie,
    watched: false,
    favorite: false,
    coupleRating: 0,
    himRating: 0,
    herRating: 0
  });
  saveState();
  renderMovies();
  renderRecommendedCartoons();
  showToast(`"${movie.title}" adicionado à Maratona M&M! 🎬`);
}

// ==========================================================================
// Modal Detalhado do Filme
// ==========================================================================
function openMovieModal(movieId, temporaryMovie = null) {
  const movie = temporaryMovie || state.movies.find((m) => m.id === movieId);
  if (!movie) return;

  activeModalMovieId = temporaryMovie ? null : movie.id;

  const modal = document.getElementById('movie-modal');
  const posterSrc = movie.poster || createFallbackPoster(movie.title);

  document.getElementById('modal-backdrop').style.backgroundImage = `url('${posterSrc}')`;
  document.getElementById('modal-poster').src = posterSrc;
  document.getElementById('modal-poster').alt = `Capa de ${movie.title}`;
  document.getElementById('modal-movie-title').textContent = movie.title;
  document.getElementById('modal-movie-info').textContent = `${movie.year} • ${movie.duration} • ${movie.genre}`;
  document.getElementById('modal-rating').textContent = movie.rating || '7.5';
  document.getElementById('modal-synopsis').textContent = movie.synopsis;

  const badgesEl = document.getElementById('modal-badges');
  badgesEl.innerHTML = `
    <span class="modal-badge">${movie.isCartoon ? '✨ Desenho / Animação' : '🎬 Filme'}</span>
    ${movie.watched ? '<span class="modal-badge">✓ Assistido</span>' : ''}
  `;

  // Prévia de vídeo da API do iTunes
  const previewWrap = document.getElementById('modal-preview-wrap');
  const previewVideo = document.getElementById('modal-preview-video');
  if (movie.previewUrl) {
    previewWrap.classList.remove('hidden');
    previewVideo.src = movie.previewUrl;
  } else {
    previewWrap.classList.add('hidden');
    previewVideo.removeAttribute('src');
  }

  // Link YouTube Trailer
  const ytLink = document.getElementById('modal-btn-youtube');
  ytLink.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' trailer dublado')}`;

  // Botões de ação (se for da lista do casal)
  const btnWatched = document.getElementById('modal-btn-watched');
  const btnFav = document.getElementById('modal-btn-favorite');
  const btnRemove = document.getElementById('modal-btn-remove');
  const himStars = document.getElementById('modal-him-stars');
  const herStars = document.getElementById('modal-her-stars');

  if (temporaryMovie) {
    btnWatched.classList.add('hidden');
    btnFav.classList.add('hidden');
    btnRemove.classList.add('hidden');
    if (himStars) himStars.innerHTML = '<small style="color:var(--text-muted)">Adicione à lista</small>';
    if (herStars) herStars.innerHTML = '<small style="color:var(--text-muted)">para avaliar</small>';
  } else {
    btnWatched.classList.remove('hidden');
    btnFav.classList.remove('hidden');
    btnRemove.classList.remove('hidden');

    btnWatched.innerHTML = movie.watched
      ? '<i data-lucide="rotate-ccw"></i><span>Marcar Não Visto</span>'
      : '<i data-lucide="check-circle-2"></i><span>Marcar Assistido</span>';

    btnFav.innerHTML = movie.favorite
      ? '<i data-lucide="heart-off"></i><span>Remover Favorito</span>'
      : '<i data-lucide="heart"></i><span>Favoritar ❤️</span>';

    renderBattleStars(movie);
  }

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  refreshIcons();
}

function renderBattleStars(movie) {
  const lblHim = document.getElementById('modal-label-him');
  const lblHer = document.getElementById('modal-label-her');
  if (lblHim) lblHim.textContent = `${getProfileName('him')} 💚:`;
  if (lblHer) lblHer.textContent = `${getProfileName('her')} ❤️:`;

  const renderRow = (elId, field, emoji, label) => {
    const container = document.getElementById(elId);
    if (!container) return;
    const val = Number(movie[field] || 0);
    container.innerHTML = [1, 2, 3, 4, 5]
      .map(
        (n) => `
        <button type="button" class="star-btn ${n <= val ? 'active' : ''}" data-star="${n}" aria-label="${label} ${n} de 5">
          ${emoji}
        </button>
      `
      )
      .join('');

    container.querySelectorAll('.star-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = Number(btn.dataset.star);
        movie[field] = rating;
        renderBattleStars(movie);
        renderBattleRanking();
        renderMovies();
        patchCloud({ movieRating: { movieId: movie.id, field, rating } });
        showToast(`${label} salva: ${rating}/5 ${emoji}`);
      });
    });
  };

  renderRow('modal-him-stars', 'himRating', '💚', `Nota ${getProfileName('him')}`);
  renderRow('modal-her-stars', 'herRating', '❤️', `Nota ${getProfileName('her')}`);
}

function renderBattleRanking() {
  const list = document.getElementById('battle-ranking-list');
  const badge = document.getElementById('battle-sync-badge');
  if (!list) return;

  const rated = state.movies
    .filter((m) => (m.himRating || 0) > 0 || (m.herRating || 0) > 0)
    .map((m) => {
      const him = Number(m.himRating || 0);
      const her = Number(m.herRating || 0);
      const count = (him > 0 ? 1 : 0) + (her > 0 ? 1 : 0);
      const avg = count ? (him + her) / count : 0;
      return { movie: m, him, her, avg };
    })
    .sort((a, b) => b.avg - a.avg);

  const bothRated = rated.filter((r) => r.him > 0 && r.her > 0);
  if (badge) {
    if (bothRated.length) {
      const totalDiff = bothRated.reduce((acc, r) => acc + Math.abs(r.him - r.her), 0);
      const syncPct = Math.max(0, Math.round(100 - (totalDiff / (bothRated.length * 4)) * 100));
      badge.textContent = `Sintonia M&M: ${syncPct}% 💚❤️`;
    } else {
      badge.textContent = `${rated.length} avaliado(s)`;
    }
  }

  if (!rated.length) {
    list.innerHTML = `<div class="empty-state" style="padding:20px;">Ainda nenhum filme avaliado! Cliquem em um filme acima para começar a Batalha de Notas M vs M 🏆</div>`;
    return;
  }

  list.innerHTML = rated
    .map((item, i) => {
      const poster = item.movie.poster || createFallbackPoster(item.movie.title);
      const matchTag = item.him > 0 && item.her > 0 && item.him === item.her ? ' • ✨ Sintonia!' : '';
      return `
        <div class="battle-row" data-battle-movie="${item.movie.id}">
          <span class="battle-pos">#${i + 1}</span>
          <img src="${poster}" alt="${item.movie.title}" class="battle-thumb" referrerpolicy="no-referrer" />
          <div class="battle-info">
            <h4>${item.movie.title}</h4>
            <div class="battle-scores">
              <span>${getProfileName('him')} 💚: <strong>${item.him || '-'}</strong>/5</span>
              <span>${getProfileName('her')} ❤️: <strong>${item.her || '-'}</strong>/5${matchTag}</span>
            </div>
          </div>
          <span class="battle-avg">★ ${item.avg.toFixed(1)}</span>
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('[data-battle-movie]').forEach((row) => {
    row.addEventListener('click', () => openMovieModal(row.dataset.battleMovie));
  });
}

function closeMovieModal() {
  const modal = document.getElementById('movie-modal');
  const video = document.getElementById('modal-preview-video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
  }
  modal.classList.add('hidden');
  document.body.style.overflow = '';
  activeModalMovieId = null;
}

// ==========================================================================
// Renderização: Cardápio
// ==========================================================================
function renderMenu() {
  const coursesGrid = document.getElementById('menu-courses-grid');
  if (coursesGrid) {
    coursesGrid.innerHTML = state.courses
      .map(
        (course) => `
        <article class="course-card">
          <div class="course-photo-wrap">
            <img src="${course.photo}" alt="${course.title}" loading="lazy" />
            <div class="course-photo-overlay">
              <span class="course-type-tag ${course.typeClass}">${course.type}</span>
              <h3>${course.title}</h3>
            </div>
          </div>
          <div class="course-body">
            <div class="course-meta-pills">
              <span class="meta-pill">⏱ ${course.time}</span>
              <span class="meta-pill">✨ ${course.vibe}</span>
            </div>
            <p class="course-desc">${course.description}</p>
            <div>
              <p class="checklist-title">Checklist de Ingredientes</p>
              <div class="checklist-items">
                ${course.ingredients
                  .map(
                    (item) => `
                    <div class="check-row ${item.checked ? 'checked' : ''}" data-course-id="${course.id}" data-ing-id="${item.id}" role="checkbox" aria-checked="${item.checked}" tabindex="0">
                      <span class="check-box">${item.checked ? '✓' : ''}</span>
                      <span class="check-text">${item.text}</span>
                    </div>
                  `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    coursesGrid.querySelectorAll('.check-row').forEach((row) => {
      const toggle = () => {
        const course = state.courses.find((c) => c.id === row.dataset.courseId);
        const ing = course?.ingredients.find((i) => i.id === row.dataset.ingId);
        if (!ing) return;
        ing.checked = !ing.checked;
        saveState();
        renderMenu();
        updateDashboardStats();
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  const extrasList = document.getElementById('menu-extras-list');
  if (extrasList) {
    extrasList.innerHTML = state.extras
      .map(
        (item) => `
        <div class="check-row ${item.checked ? 'checked' : ''}" data-extra-id="${item.id}" role="checkbox" aria-checked="${item.checked}" tabindex="0">
          <span class="check-box">${item.checked ? '✓' : ''}</span>
          <span class="check-text">${item.text}</span>
        </div>
      `
      )
      .join('');

    extrasList.querySelectorAll('.check-row').forEach((row) => {
      const toggle = () => {
        const extra = state.extras.find((e) => e.id === row.dataset.extraId);
        if (!extra) return;
        extra.checked = !extra.checked;
        saveState();
        renderMenu();
        updateDashboardStats();
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }
}

// ==========================================================================
// Renderização: Desenhos Recomendados & Ideias de O que Fazer
// ==========================================================================
function renderRecommendedCartoons() {
  const grid = document.getElementById('recommended-cartoons-grid');
  if (!grid) return;

  grid.innerHTML = RECOMMENDED_CARTOONS.map((rec) => {
    const posterSrc =
      rec.poster ||
      state.recommendedPosters[rec.id]?.poster ||
      createFallbackPoster(rec.title, '#f4d35e');
    const inList = state.movies.some(
      (m) => m.title.toLowerCase() === rec.title.toLowerCase()
    );
    return `
      <article class="cartoon-card">
        <div class="cartoon-top">
          <img src="${posterSrc}" alt="${rec.title}" class="cartoon-poster" loading="lazy" referrerpolicy="no-referrer" />
          <div class="cartoon-info">
            <h4>${rec.title}</h4>
            <p class="cartoon-meta">${rec.year} • ${rec.duration} • ⭐ ${rec.rating}</p>
            <p class="cartoon-desc">${rec.synopsis}</p>
          </div>
        </div>
        <div class="cartoon-footer">
          <button type="button" class="btn btn-sm ${inList ? 'btn-secondary' : 'btn-primary'} full-width" data-add-rec="${rec.id}" ${inList ? 'disabled' : ''}>
            ${inList ? '✓ Já na Nossa Lista' : '+ Adicionar à Lista'}
          </button>
          <button type="button" class="btn btn-sm btn-outline" data-preview-rec="${rec.id}">
            Detalhes
          </button>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-add-rec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = RECOMMENDED_CARTOONS.find((r) => r.id === btn.dataset.addRec);
      if (!rec) return;
      const cached = state.recommendedPosters[rec.id];
      addMovieToList({
        ...rec,
        poster: rec.poster || cached?.poster || createFallbackPoster(rec.title),
        previewUrl: rec.previewUrl || cached?.previewUrl || ''
      });
    });
  });

  grid.querySelectorAll('[data-preview-rec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = RECOMMENDED_CARTOONS.find((r) => r.id === btn.dataset.previewRec);
      if (!rec) return;
      const cached = state.recommendedPosters[rec.id];
      openMovieModal(null, {
        ...rec,
        poster: rec.poster || cached?.poster || createFallbackPoster(rec.title),
        previewUrl: rec.previewUrl || cached?.previewUrl || ''
      });
    });
  });
}

function renderActivities() {
  const list = document.getElementById('activities-list');
  if (!list) return;

  list.innerHTML = state.activities
    .map(
      (act) => `
      <div class="activity-item ${act.done ? 'done' : ''}" data-act-id="${act.id}" role="checkbox" aria-checked="${act.done}" tabindex="0">
        <span class="check-box">${act.done ? '✓' : ''}</span>
        <span class="activity-emoji">${act.emoji || '🎄'}</span>
        <div class="activity-content">
          <p class="activity-title">${act.title}</p>
          ${act.desc ? `<p class="activity-desc">${act.desc}</p>` : ''}
        </div>
      </div>
    `
    )
    .join('');

  list.querySelectorAll('.activity-item').forEach((item) => {
    const toggle = () => {
      const act = state.activities.find((a) => a.id === item.dataset.actId);
      if (!act) return;
      act.done = !act.done;
      saveState();
      renderActivities();
      updateDashboardStats();
    };
    item.addEventListener('click', toggle);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

// ==========================================================================
// Efeito de Neve Sutil
// ==========================================================================
function initSnow() {
  const container = document.getElementById('snow-container');
  if (!container) return;
  container.innerHTML = '';
  const count = window.innerWidth < 640 ? 18 : 30;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';
    const size = Math.random() * 4 + 2.5;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.animationDuration = `${Math.random() * 8 + 7}s`;
    flake.style.animationDelay = `${Math.random() * 8}s`;
    container.appendChild(flake);
  }
}

// ==========================================================================
// Inicialização e Eventos
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Navegação
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.nav));
  });

  // Neve toggle
  const snowBtn = document.getElementById('toggle-snow');
  snowBtn?.addEventListener('click', () => {
    snowEnabled = !snowEnabled;
    document.getElementById('snow-container').classList.toggle('hidden', !snowEnabled);
    snowBtn.classList.toggle('is-off', !snowEnabled);
    showToast(snowEnabled ? 'Neve ligada ❄️' : 'Neve pausada');
  });

  // Botões da Roleta
  document.getElementById('btn-spin-movie')?.addEventListener('click', spinMovieRoulette);
  document.getElementById('btn-open-roulette')?.addEventListener('click', () => {
    document.querySelector('.roulette-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(spinMovieRoulette, 250);
  });

  // Busca de filmes (ao enviar e ao digitar com sugestões ao vivo)
  const searchInput = document.getElementById('movie-search-input');
  document.getElementById('movie-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(liveSearchTimer);
    handleApiSearch(searchInput.value);
  });

  searchInput?.addEventListener('input', () => {
    clearTimeout(liveSearchTimer);
    const val = searchInput.value.trim();
    if (!val) {
      liveSearchSeq++;
      document.getElementById('api-search-status')?.classList.add('hidden');
      document.getElementById('api-search-results')?.classList.add('hidden');
      return;
    }
    if (val.length < 2) return;
    liveSearchTimer = setTimeout(() => {
      handleApiSearch(val);
    }, 320);
  });

  // Sugestões ao digitar no formulário manual de filmes
  let manualSugTimer = null;
  let manualSugSeq = 0;
  const manualTitleInput = document.getElementById('manual-movie-title');
  const manualSugBox = document.getElementById('manual-suggestions');

  manualTitleInput?.addEventListener('input', () => {
    clearTimeout(manualSugTimer);
    const val = manualTitleInput.value.trim();
    if (val.length < 2) {
      manualSugSeq++;
      manualSugBox?.classList.add('hidden');
      return;
    }

    const reqId = ++manualSugSeq;
    manualSugTimer = setTimeout(async () => {
      try {
        const items = await fetchMoviesFromApi(val, 5);
        if (reqId !== manualSugSeq || !manualSugBox) return;
        if (!items.length) {
          manualSugBox.classList.add('hidden');
          return;
        }
        manualSugBox.innerHTML = items
          .map(
            (m, i) => `
            <button type="button" class="manual-sug-item" data-manual-sug="${i}">
              <img src="${m.poster}" alt="${m.title}" class="manual-sug-poster" referrerpolicy="no-referrer" />
              <div class="manual-sug-info">
                <strong>${m.title}</strong>
                <small>${m.year} • ${m.duration} • ⭐ ${m.rating}</small>
              </div>
              <span class="manual-sug-pick">Selecionar ✓</span>
            </button>
          `
          )
          .join('');
        manualSugBox.classList.remove('hidden');

        manualSugBox.querySelectorAll('[data-manual-sug]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const picked = items[Number(btn.dataset.manualSug)];
            if (!picked) return;
            document.getElementById('manual-movie-title').value = picked.title;
            document.getElementById('manual-movie-year').value = picked.year;
            document.getElementById('manual-movie-poster').value = picked.poster.startsWith('http') ? picked.poster : '';
            document.getElementById('manual-movie-synopsis').value = picked.synopsis;
            const cb = document.getElementById('manual-movie-cartoon');
            if (cb) cb.checked = Boolean(picked.isCartoon);
            manualSugBox.classList.add('hidden');
            showToast(`"${picked.title}" selecionado! Clique em Adicionar à Lista 🎬`);

            // Tenta buscar sinopse em PT-BR para preencher melhor
            const ptSyn = await fetchWikiSynopsisPt(picked.title);
            const synField = document.getElementById('manual-movie-synopsis');
            if (ptSyn && synField && document.getElementById('manual-movie-title').value === picked.title) {
              synField.value = ptSyn.slice(0, 260);
            }
          });
        });
      } catch (_) {
        manualSugBox?.classList.add('hidden');
      }
    }, 300);
  });

  // Adicionar filme manualmente
  document.getElementById('manual-movie-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleEl = document.getElementById('manual-movie-title');
    const yearEl = document.getElementById('manual-movie-year');
    const posterEl = document.getElementById('manual-movie-poster');
    const synEl = document.getElementById('manual-movie-synopsis');
    const cartoonEl = document.getElementById('manual-movie-cartoon');

    const title = titleEl.value.trim();
    if (!title) return;

    const year = yearEl.value.trim() || 'Natal';
    const posterUrl = posterEl.value.trim();
    const isCartoon = Boolean(cartoonEl?.checked);
    const synopsis =
      synEl.value.trim() ||
      `Adicionado manualmente por ${getProfileName(getActiveUser())} ${getProfileEmoji(getActiveUser())} para a Maratona Natal M&M!`;

    addMovieToList({
      id: `manual-${Date.now()}`,
      title,
      year,
      duration: isCartoon ? 'Desenho' : 'Filme',
      genre: isCartoon ? 'Animação • Lista M&M' : 'Filme • Lista M&M',
      rating: guessRating(title),
      isCartoon,
      synopsis,
      poster: posterUrl || createFallbackPoster(title),
      previewUrl: ''
    });

    titleEl.value = '';
    yearEl.value = '';
    posterEl.value = '';
    synEl.value = '';
    manualSugBox?.classList.add('hidden');
    const details = document.getElementById('manual-movie-details');
    if (details) details.open = false;
  });

  document.querySelectorAll('[data-quick-search]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const term = chip.dataset.quickSearch;
      document.getElementById('movie-search-input').value = term;
      handleApiSearch(term);
    });
  });

  // Filtros de filmes
  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      currentFilter = pill.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderMovies();
    });
  });

  // Modal eventos
  document.getElementById('modal-close')?.addEventListener('click', closeMovieModal);
  document.getElementById('movie-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'movie-modal') closeMovieModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMovieModal();
  });

  document.getElementById('modal-btn-watched')?.addEventListener('click', () => {
    const movie = state.movies.find((m) => m.id === activeModalMovieId);
    if (!movie) return;
    movie.watched = !movie.watched;
    saveState();
    renderMovies();
    openMovieModal(movie.id);
    showToast(movie.watched ? `"${movie.title}" marcado como assistido! 🎄` : 'Marcado como falta assistir');
  });

  document.getElementById('modal-btn-favorite')?.addEventListener('click', () => {
    const movie = state.movies.find((m) => m.id === activeModalMovieId);
    if (!movie) return;
    movie.favorite = !movie.favorite;
    saveState();
    renderMovies();
    openMovieModal(movie.id);
    showToast(movie.favorite ? `"${movie.title}" nos favoritos! ❤️` : 'Removido dos favoritos');
  });

  document.getElementById('modal-btn-remove')?.addEventListener('click', () => {
    const movie = state.movies.find((m) => m.id === activeModalMovieId);
    if (!movie) return;
    state.movies = state.movies.filter((m) => m.id !== activeModalMovieId);
    saveState();
    closeMovieModal();
    renderMovies();
    renderRecommendedCartoons();
    showToast(`"${movie.title}" removido da lista.`);
  });

  // Adicionar item extra no Cardápio
  document.getElementById('add-extra-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('extra-item-input');
    const text = input.value.trim();
    if (!text) return;
    state.extras.push({ id: `extra-${Date.now()}`, text, checked: false });
    input.value = '';
    saveState();
    renderMenu();
    updateDashboardStats();
    showToast('Item adicionado ao cardápio! 🍽️');
  });

  // Adicionar nova ideia de atividade
  document.getElementById('add-activity-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('activity-input');
    const title = input.value.trim();
    if (!title) return;
    state.activities.push({
      id: `act-${Date.now()}`,
      emoji: '✨',
      title,
      desc: 'Ideia personalizada do casal Natal M&M',
      done: false
    });
    input.value = '';
    saveState();
    renderActivities();
    updateDashboardStats();
    showToast('Nova ideia adicionada ao roteiro! 🎁');
  });

  // Render inicial
  initSnow();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  initProfileSelector();
  initShoppingEvents();
  renderAll();
  initKitchenTimer();
  initPwaInstall();

  // Sincronização inicial, periódica (8s) e ao voltar para a aba (Neon Postgres)
  syncFromCloud();
  setInterval(() => {
    if (document.visibilityState === 'visible') syncFromCloud(true);
  }, 8000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncFromCloud(true);
  });

  // Switcher do Bingo (Minha Cartela vs Espiar Outro)
  document.getElementById('btn-bingo-mine')?.addEventListener('click', () => {
    bingoViewMode = 'mine';
    renderBingo();
  });
  document.getElementById('btn-bingo-other')?.addEventListener('click', () => {
    bingoViewMode = 'other';
    renderBingo();
  });

  // Nova rodada de Bingo (gera 2 cartelas diferentes e zera vencedor no Neon)
  document.getElementById('btn-new-bingo')?.addEventListener('click', () => {
    const newBoards = { him: generateBingoBoard(), her: generateBingoBoard() };
    state.bingoBoards = newBoards;
    state.bingoWinner = null;
    bingoViewMode = 'mine';
    renderBingo();
    patchCloud({ bingoBoards: newBoards, bingoWinner: null });
    showToast('Nova rodada de Bingo iniciada para os dois! 🎄');
  });

  // Salvar sabor da Paleta de Tigela
  document.getElementById('paleta-flavor-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('paleta-flavor-input');
    state.paletaFlavor = input.value.trim();
    renderKitchenMode();
    patchCloud({ paletaFlavor: state.paletaFlavor });
    showToast('Sabores da Paleta de Tigela salvos! 🍨');
  });
});

function renderAll() {
  updateProfileUI();
  renderMovies();
  renderBattleRanking();
  renderMenu();
  renderKitchenMode();
  renderShoppingList();
  renderBingo();
  renderRecommendedCartoons();
  renderActivities();
  updateDashboardStats();
  refreshIcons();
}

// ==========================================================================
// Sistema de Perfil ("Login" simples: Matheus 💚 / Manu ❤️)
// ==========================================================================
function openProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (!modal) return;
  updateProfileUI();
  modal.classList.remove('hidden');
}

function closeProfileModal() {
  document.getElementById('profile-modal')?.classList.add('hidden');
}

function selectProfile(who) {
  currentUser = who === 'her' ? 'her' : 'him';
  localStorage.setItem(USER_STORAGE_KEY, currentUser);
  bingoViewMode = 'mine';
  closeProfileModal();
  renderAll();
  showToast(`Bem-vindo(a), ${getProfileName(currentUser)} ${getProfileEmoji(currentUser)}!`);
}

function updateProfileUI() {
  const active = getActiveUser();
  const hEmoji = document.getElementById('header-profile-emoji');
  const hName = document.getElementById('header-profile-name');
  if (hEmoji) hEmoji.textContent = currentUser ? getProfileEmoji(active) : '🎄';
  if (hName) hName.textContent = currentUser ? getProfileName(active) : 'Quem é?';

  const cHim = document.getElementById('choice-name-him');
  const cHer = document.getElementById('choice-name-her');
  if (cHim) cHim.textContent = getProfileName('him');
  if (cHer) cHer.textContent = getProfileName('her');

  document.querySelectorAll('[data-choose-profile]').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.chooseProfile === currentUser);
  });

  const inHim = document.getElementById('input-name-him');
  const inHer = document.getElementById('input-name-her');
  if (inHim && document.activeElement !== inHim) inHim.value = getProfileName('him');
  if (inHer && document.activeElement !== inHer) inHer.value = getProfileName('her');
}

function initProfileSelector() {
  document.getElementById('btn-profile-switch')?.addEventListener('click', openProfileModal);

  document.querySelectorAll('[data-choose-profile]').forEach((btn) => {
    btn.addEventListener('click', () => selectProfile(btn.dataset.chooseProfile));
  });

  document.getElementById('profile-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'profile-modal' && currentUser) closeProfileModal();
  });

  document.getElementById('rename-profiles-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const himVal = document.getElementById('input-name-him').value.trim() || 'Matheus';
    const herVal = document.getElementById('input-name-her').value.trim() || 'Manu';
    state.profiles = { him: himVal, her: herVal };
    updateProfileUI();
    renderAll();
    patchCloud({ profiles: state.profiles });
    showToast(`Nomes atualizados: ${himVal} & ${herVal}! 💚❤️`);
  });

  // Se ainda não escolheu perfil neste celular, abre o modal de boas-vindas
  if (!currentUser) {
    openProfileModal();
  }
}

// ==========================================================================
// Listinha de Compras Compartilhada (Sincronizada via Neon Postgres)
// ==========================================================================
function initShoppingEvents() {
  document.getElementById('shopping-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('shopping-item-name');
    const qtyEl = document.getElementById('shopping-item-qty');
    const catEl = document.getElementById('shopping-item-cat');
    const name = nameEl.value.trim();
    if (!name) return;

    const item = {
      id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      qty: qtyEl.value.trim(),
      category: catEl.value || 'Outros',
      addedBy: getActiveUser(),
      bought: false,
      boughtBy: ''
    };
    state.shoppingList.unshift(item);
    nameEl.value = '';
    qtyEl.value = '';
    renderShoppingList();
    patchCloud({ shoppingList: state.shoppingList });
    showToast(`"${name}" adicionado na lista de compras! 🛒`);
  });

  document.querySelectorAll('.shopping-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      shoppingFilter = btn.dataset.shopFilter;
      document.querySelectorAll('.shopping-filter').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderShoppingList();
    });
  });

  document.getElementById('btn-refresh-shopping')?.addEventListener('click', async () => {
    await syncFromCloud();
    showToast('Lista sincronizada! 🔄');
  });
}

function renderShoppingList() {
  const container = document.getElementById('shopping-list-container');
  if (!container) return;

  const list = state.shoppingList || [];
  const total = list.length;
  const boughtCount = list.filter((i) => i.bought).length;
  const pendingCount = total - boughtCount;
  const pct = total ? Math.round((boughtCount / total) * 100) : 0;

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setTxt('shop-count-all', total);
  setTxt('shop-count-pending', pendingCount);
  setTxt('shop-count-bought', boughtCount);
  setTxt('shopping-progress-label', `${pct}% comprado`);

  const filtered = list.filter((item) => {
    if (shoppingFilter === 'pending') return !item.bought;
    if (shoppingFilter === 'bought') return item.bought;
    return true;
  });

  if (!filtered.length) {
    container.innerHTML = `<div class="empty-state">Nenhum item nesta aba da listinha de compras ainda. 🛒</div>`;
    return;
  }

  const categories = ['Jantar Carbonara', 'Sobremesa Paleta', 'Bebidas & Petiscos', 'Outros'];
  const catEmoji = {
    'Jantar Carbonara': '🍝',
    'Sobremesa Paleta': '🍨',
    'Bebidas & Petiscos': '🍿',
    'Outros': '🎁'
  };

  const groupsHtml = categories
    .map((cat) => {
      const items = filtered.filter((i) => (i.category || 'Outros') === cat);
      if (!items.length) return '';
      return `
        <div class="shopping-cat-card">
          <h3 class="shopping-cat-title">${catEmoji[cat] || '🎄'} ${cat}</h3>
          <div class="shopping-items-stack">
            ${items
              .map((item) => {
                const adder = `${getProfileName(item.addedBy)} ${getProfileEmoji(item.addedBy)}`;
                const buyerInfo = item.bought && item.boughtBy
                  ? ` • Pegou: ${getProfileName(item.boughtBy)} ${getProfileEmoji(item.boughtBy)}`
                  : '';
                return `
                  <div class="shopping-row ${item.bought ? 'bought' : ''}">
                    <div class="shop-toggle-area" data-shop-toggle="${item.id}" role="checkbox" aria-checked="${item.bought}" tabindex="0">
                      <span class="check-box">${item.bought ? '✓' : ''}</span>
                      <div class="shop-item-info">
                        <div class="shop-item-title">
                          <span>${item.name}</span>
                          ${item.qty ? `<span class="shop-qty-tag">${item.qty}</span>` : ''}
                        </div>
                        <p class="shop-item-meta">Adicionado por ${adder}${buyerInfo}</p>
                      </div>
                    </div>
                    <button type="button" class="shop-del-btn" data-shop-del="${item.id}" aria-label="Remover ${item.name}" title="Remover item">✕</button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = groupsHtml;

  container.querySelectorAll('[data-shop-toggle]').forEach((el) => {
    const toggle = () => {
      const item = state.shoppingList.find((i) => i.id === el.dataset.shopToggle);
      if (!item) return;
      item.bought = !item.bought;
      item.boughtBy = item.bought ? getActiveUser() : '';
      renderShoppingList();
      patchCloud({ shoppingList: state.shoppingList });
    };
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  container.querySelectorAll('[data-shop-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shoppingList = state.shoppingList.filter((i) => i.id !== btn.dataset.shopDel);
      renderShoppingList();
      patchCloud({ shoppingList: state.shoppingList });
      showToast('Item removido da lista de compras.');
    });
  });
}

// ==========================================================================
// Modo Cozinha (Passo a Passo Carbonara + Timer + Sabores da Paleta)
// ==========================================================================
let timerSeconds = 480;
let timerInterval = null;

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playKitchenBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.16);
    });
  } catch (_) {}
}

function updateTimerUI() {
  const display = document.getElementById('kitchen-timer-display');
  const toggleBtn = document.getElementById('btn-timer-toggle');
  if (display) {
    display.textContent = formatTimer(timerSeconds);
    display.classList.toggle('is-done', timerSeconds === 0);
  }
  if (toggleBtn) {
    toggleBtn.innerHTML = timerInterval
      ? '<i data-lucide="pause"></i><span>Pausar</span>'
      : '<i data-lucide="play"></i><span>Iniciar</span>';
    refreshIcons();
  }
}

function initKitchenTimer() {
  updateTimerUI();

  document.querySelectorAll('[data-timer-sec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timerSeconds = Number(btn.dataset.timerSec);
      updateTimerUI();
    });
  });

  document.querySelectorAll('[data-timer-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      timerSeconds += Number(btn.dataset.timerAdd);
      updateTimerUI();
    });
  });

  document.getElementById('btn-timer-toggle')?.addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      updateTimerUI();
      return;
    }
    if (timerSeconds <= 0) timerSeconds = 480;
    timerInterval = setInterval(() => {
      timerSeconds--;
      if (timerSeconds <= 0) {
        timerSeconds = 0;
        clearInterval(timerInterval);
        timerInterval = null;
        playKitchenBeep();
        showToast('⏱️ Timer finalizado! Hora de checar a cozinha! 🍝');
      }
      updateTimerUI();
    }, 1000);
    updateTimerUI();
  });

  document.getElementById('btn-timer-reset')?.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 480;
    updateTimerUI();
  });
}

function renderKitchenMode() {
  const stepsEl = document.getElementById('kitchen-steps-list');
  if (stepsEl) {
    stepsEl.innerHTML = state.kitchenSteps
      .map(
        (step) => `
        <div class="check-row ${step.done ? 'checked' : ''}" data-kitchen-step="${step.id}" role="checkbox" aria-checked="${step.done}" tabindex="0">
          <span class="check-box">${step.done ? '✓' : ''}</span>
          <span class="check-text">${step.text}</span>
        </div>
      `
      )
      .join('');

    stepsEl.querySelectorAll('[data-kitchen-step]').forEach((row) => {
      const toggle = () => {
        const s = state.kitchenSteps.find((x) => x.id === row.dataset.kitchenStep);
        if (!s) return;
        s.done = !s.done;
        saveState();
        renderKitchenMode();
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  const input = document.getElementById('paleta-flavor-input');
  const saved = document.getElementById('paleta-flavor-saved');
  if (input && document.activeElement !== input) {
    input.value = state.paletaFlavor || '';
  }
  if (saved) {
    saved.textContent = state.paletaFlavor
      ? `🍨 Escolhido: ${state.paletaFlavor}`
      : 'Ainda não escolheram os sabores da Paleta de Tigela.';
  }
}

// ==========================================================================
// Bingo dos Filmes de Natal (3x3 Interativo)
// ==========================================================================
const BINGO_WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

function hasBingoWin(cells) {
  return BINGO_WIN_LINES.some((line) => line.every((idx) => cells[idx]?.marked));
}

function renderBingo() {
  const grid = document.getElementById('bingo-grid');
  const winBanner = document.getElementById('bingo-win-banner');
  const btnMine = document.getElementById('btn-bingo-mine');
  const btnOther = document.getElementById('btn-bingo-other');
  if (!grid) return;

  const me = getActiveUser();
  const other = me === 'him' ? 'her' : 'him';
  const viewingWho = bingoViewMode === 'other' ? other : me;
  const isReadOnly = viewingWho !== me;
  const cells = state.bingoBoards?.[viewingWho] || generateBingoBoard();

  if (btnMine) {
    btnMine.classList.toggle('active', bingoViewMode === 'mine');
    btnMine.textContent = `🎯 Minha Cartela (${getProfileName(me)} ${getProfileEmoji(me)})`;
  }
  if (btnOther) {
    btnOther.classList.toggle('active', bingoViewMode === 'other');
    btnOther.textContent = `👀 Espiar ${getProfileName(other)} ${getProfileEmoji(other)}`;
  }

  if (winBanner) {
    if (state.bingoWinner) {
      const winnerEmoji = getProfileEmoji(state.bingoWinner.who);
      const timeStr = state.bingoWinner.at ? ` às ${state.bingoWinner.at}` : '';
      winBanner.innerHTML = `🏆 <strong>BINGO! ${state.bingoWinner.name} ${winnerEmoji} GANHOU ESTA RODADA${timeStr}!</strong> 🎉 Hora de cobrar o prêmio ou clicar em <em>Nova Rodada</em>!`;
      winBanner.classList.remove('hidden');
    } else {
      winBanner.classList.add('hidden');
    }
  }

  grid.innerHTML = cells
    .map(
      (cell, idx) => `
      <button type="button" class="bingo-cell ${cell.marked ? 'marked' : ''} ${cell.free ? 'is-free' : ''} ${isReadOnly ? 'is-readonly' : ''}" data-bingo-idx="${idx}" ${isReadOnly ? 'disabled' : ''}>
        ${cell.marked ? '<span class="bingo-check-mark">✓</span>' : ''}
        <span class="bingo-emoji">${cell.emoji}</span>
        <span>${cell.text}</span>
      </button>
    `
    )
    .join('');

  if (isReadOnly) return;

  grid.querySelectorAll('[data-bingo-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.bingoIdx);
      const board = state.bingoBoards[me];
      const cell = board?.[idx];
      if (!cell || cell.free) return;

      cell.marked = !cell.marked;
      const patch = { bingoBoards: { [me]: board } };

      if (!state.bingoWinner && hasBingoWin(board)) {
        const winnerObj = {
          who: me,
          name: getProfileName(me),
          at: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        };
        state.bingoWinner = winnerObj;
        patch.bingoWinner = winnerObj;
        playKitchenBeep();
        showToast(`🏆 BINGO! ${winnerObj.name} ganhou esta rodada! 🎉`);
      }

      renderBingo();
      patchCloud(patch);
    });
  });
}

// ==========================================================================
// PWA: Service Worker + Botão Instalar na Tela Inicial
// ==========================================================================
function initPwaInstall() {
  if ('serviceWorker' in navigator && canUseCloudApi()) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('SW registro falhou:', err);
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  document.getElementById('btn-install-pwa')?.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (outcome === 'accepted') {
        showToast('Natal M&M instalado na tela inicial! 🎄📱');
      }
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIos) {
      showToast('No iPhone: toque em Compartilhar (↑) → Adicionar à Tela de Início 📱');
    } else {
      showToast('No navegador: abra o menu (⋮) → Instalar aplicativo / Adicionar à tela inicial 📱');
    }
  });
}
