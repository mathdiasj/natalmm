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

// Filmes iniciais pedidos no briefing
const DEFAULT_MOVIES = [
  {
    id: 'grinch-2018',
    title: 'O Grinch',
    apiQuery: 'O Grinch 2018',
    apiQueryFallback: 'The Grinch 2018',
    year: '2018',
    duration: '1h 25min',
    genre: 'Animação • Comédia',
    rating: '6.4',
    isCartoon: true,
    synopsis:
      'Um rabugento verde e peludo vive isolado em uma caverna no topo do Monte Crumpit com seu fiel cãozinho Max. Irritado com a alegria exagerada dos moradores de Quemlândia, o Grinch bola um plano mirabolante para roubar o Natal — mas a doçura da pequena Cindy Lou pode fazer seu coração crescer três tamanhos.',
    poster: '',
    previewUrl: '',
    watched: false,
    favorite: true,
    coupleRating: 0
  },
  {
    id: 'mickey-natal-1999',
    title: 'Aconteceu no Natal do Mickey',
    apiQuery: 'Aconteceu no Natal do Mickey',
    apiQueryFallback: "Mickey's Once Upon a Christmas",
    year: '1999',
    duration: '1h 06min',
    genre: 'Animação • Família',
    rating: '7.1',
    isCartoon: true,
    synopsis:
      'Três histórias mágicas e emocionantes de Natal estreladas pela turma clássica da Disney: Huguinho, Zezinho e Luisinho presos em um dia de Natal infinito, Pateta e Max tentando provar que o Papai Noel existe, e Mickey e Minnie descobrindo o verdadeiro valor de presentear quem se ama.',
    poster: '',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'estranho-mundo-jack-1993',
    title: 'O Estranho Mundo de Jack',
    apiQuery: 'O Estranho Mundo de Jack',
    apiQueryFallback: 'The Nightmare Before Christmas',
    year: '1993',
    duration: '1h 16min',
    genre: 'Animação • Musical',
    rating: '7.9',
    isCartoon: true,
    synopsis:
      'Jack Skellington, o Rei das Abóboras da Cidade do Halloween, está entediado com a mesma rotina assustadora todo ano. Ao descobrir por acidente a alegre Cidade do Natal, ele decide assumir o papel de Papai Noel — gerando uma mistura inesquecível de magia, música e confusão.',
    poster: '',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'esqueceram-de-mim-1990',
    title: 'Esqueceram de Mim',
    apiQuery: 'Esqueceram de Mim',
    apiQueryFallback: 'Home Alone',
    year: '1990',
    duration: '1h 43min',
    genre: 'Comédia • Clássico',
    rating: '7.7',
    isCartoon: false,
    synopsis:
      'Quando a família McCallister viaja às pressas para Paris no Natal, eles acabam esquecendo o pequeno Kevin, de 8 anos, sozinho em casa. O que parecia o sonho de qualquer criança vira uma batalha hilária quando dois ladrões atrapalhados tentam invadir a casa.',
    poster: '',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  },
  {
    id: 'charlie-brown-1965',
    title: 'O Natal do Charlie Brown',
    apiQuery: 'A Charlie Brown Christmas',
    apiQueryFallback: 'Charlie Brown Christmas',
    year: '1965',
    duration: '25min',
    genre: 'Animação • Clássico',
    rating: '8.3',
    isCartoon: true,
    synopsis:
      'Mesmo com o clima festivo por toda parte, Charlie Brown se sente desanimado com o excesso de comercialismo no Natal. Ao dirigir a peça da escola e escolher uma pequena árvore de Natal frágil, ele e Snoopy redescobrem o verdadeiro e aconchegante significado da data.',
    poster: '',
    previewUrl: '',
    watched: false,
    favorite: false,
    coupleRating: 0
  }
];

// Recomendações especiais de desenhos natalinos
const RECOMMENDED_CARTOONS = [
  {
    id: 'rec-klaus-2019',
    title: 'Klaus',
    apiQuery: 'Klaus',
    apiQueryFallback: 'Klaus',
    year: '2019',
    duration: '1h 36min',
    genre: 'Animação 2D • Emocionante',
    rating: '8.2',
    isCartoon: true,
    synopsis:
      'Um carteiro egoísta enviado para uma ilha gelada e dividida por brigas faz amizade com Klaus, um misterioso carpinteiro solitário que fabrica brinquedos. Uma das animações de Natal mais bonitas e elogiadas já feitas.',
    poster: '',
    previewUrl: ''
  },
  {
    id: 'rec-expresso-polar-2004',
    title: 'O Expresso Polar',
    apiQuery: 'O Expresso Polar',
    apiQueryFallback: 'The Polar Express',
    year: '2004',
    duration: '1h 40min',
    genre: 'Animação • Aventura',
    rating: '6.6',
    isCartoon: true,
    synopsis:
      'Na véspera de Natal, um menino que começa a duvidar da existência do Papai Noel embarca em um trem mágico rumo ao Polo Norte. Chocolate quente, neve e pura nostalgia natalina.',
    poster: '',
    previewUrl: ''
  },
  {
    id: 'rec-mickey-2-2004',
    title: 'Aconteceu de Novo no Natal do Mickey',
    apiQuery: 'Aconteceu de Novo no Natal do Mickey',
    apiQueryFallback: "Mickey's Twice Upon a Christmas",
    year: '2004',
    duration: '1h 08min',
    genre: 'Animação • Disney',
    rating: '6.4',
    isCartoon: true,
    synopsis:
      'A continuação perfeita para assistir depois do primeiro! Cinco novas histórias divertidas e fofas com Mickey, Minnie, Donald, Margarida, Pateta e Pluto celebrando o Natal.',
    poster: '',
    previewUrl: ''
  },
  {
    id: 'rec-guardioes-2012',
    title: 'A Origem dos Guardiões',
    apiQuery: 'A Origem dos Guardiões',
    apiQueryFallback: 'Rise of the Guardians',
    year: '2012',
    duration: '1h 37min',
    genre: 'Animação • Fantasia',
    rating: '7.2',
    isCartoon: true,
    synopsis:
      'Jack Frost se une ao Papai Noel, Coelhinho da Páscoa, Fada do Dente e Sandman para proteger a imaginação e os sonhos das crianças contra o temido Breu.',
    poster: '',
    previewUrl: ''
  },
  {
    id: 'rec-operacao-presente-2011',
    title: 'Operação Presente',
    apiQuery: 'Operação Presente',
    apiQueryFallback: 'Arthur Christmas',
    year: '2011',
    duration: '1h 37min',
    genre: 'Animação • Comédia',
    rating: '7.1',
    isCartoon: true,
    synopsis:
      'Como o Papai Noel entrega bilhões de presentes em uma única noite? Com uma mega operação secreta! Mas quando um único presente é esquecido, Arthur — o filho mais desastrado do Noel — sai em uma missão maluca antes do amanhecer.',
    poster: '',
    previewUrl: ''
  },
  {
    id: 'rec-shrek-2007',
    title: 'Shrek Bate o Sino',
    apiQuery: 'Shrek the Halls',
    apiQueryFallback: 'Shrek the Halls',
    year: '2007',
    duration: '28min',
    genre: 'Animação • Curta Comédia',
    rating: '6.5',
    isCartoon: true,
    synopsis:
      'Shrek só queria passar um Natal tranquilo no pântano com Fiona e os bebês, mas o Burro, o Gato de Botas e toda a turma invadem a casa para ensinar como se comemora o Natal de verdade.',
    poster: '',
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

// ==========================================================================
// Estado da Aplicação
// ==========================================================================
let state = loadState();
let currentFilter = 'all';
let activeModalMovieId = null;
let snowEnabled = true;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        movies: Array.isArray(parsed.movies) && parsed.movies.length ? parsed.movies : structuredClone(DEFAULT_MOVIES),
        courses: Array.isArray(parsed.courses) && parsed.courses.length ? parsed.courses : structuredClone(DEFAULT_MENU_COURSES),
        extras: Array.isArray(parsed.extras) ? parsed.extras : structuredClone(DEFAULT_MENU_EXTRAS),
        activities: Array.isArray(parsed.activities) ? parsed.activities : structuredClone(DEFAULT_ACTIVITIES),
        recommendedPosters: parsed.recommendedPosters || {}
      };
    }
  } catch (err) {
    console.warn('Erro ao carregar localStorage:', err);
  }
  return {
    movies: structuredClone(DEFAULT_MOVIES),
    courses: structuredClone(DEFAULT_MENU_COURSES),
    extras: structuredClone(DEFAULT_MENU_EXTRAS),
    activities: structuredClone(DEFAULT_ACTIVITIES),
    recommendedPosters: {}
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Erro ao salvar localStorage:', err);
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
// Integração com API de Filmes (iTunes Search API — gratuita, sem API Key)
// ==========================================================================
async function fetchItunesMovies(term, limit = 8) {
  const cleanTerm = term.trim();
  if (!cleanTerm) return [];

  const queryBr = `https://itunes.apple.com/search?term=${encodeURIComponent(cleanTerm)}&media=movie&country=br&lang=pt_br&limit=${limit}`;
  let res = await fetch(queryBr);
  let data = await res.json();

  if (!data.results || data.results.length === 0) {
    const queryUs = `https://itunes.apple.com/search?term=${encodeURIComponent(cleanTerm)}&media=movie&country=us&limit=${limit}`;
    res = await fetch(queryUs);
    data = await res.json();
  }

  return (data.results || []).map((item) => {
    const poster = item.artworkUrl100
      ? item.artworkUrl100.replace('100x100bb', '600x600bb')
      : createFallbackPoster(item.trackName);
    const year = item.releaseDate ? String(item.releaseDate).slice(0, 4) : 'Natal';
    const genre = item.primaryGenreName || 'Filme';
    const isCartoon = /anim|kids|family|família|infantil/i.test(genre);
    return {
      id: `itunes-${item.trackId}`,
      title: item.trackName || 'Sem título',
      year,
      duration: formatDuration(item.trackTimeMillis),
      genre,
      rating: guessRating(item.trackName),
      isCartoon,
      synopsis:
        item.longDescription ||
        item.shortDescription ||
        'Filme adicionado via busca da API para a maratona Natal M&M! Clique em Trailer no YouTube para conferir mais detalhes.',
      poster,
      previewUrl: item.previewUrl || '',
      watched: false,
      favorite: false,
      coupleRating: 0
    };
  });
}

// Enriquecer capas e prévias dos filmes iniciais e desenhos recomendados em segundo plano
async function hydrateDefaultPosters() {
  let changed = false;

  const hydrateItem = async (movie) => {
    if (movie.poster && movie.poster.startsWith('http')) return;
    try {
      let results = await fetchItunesMovies(movie.apiQuery || movie.title, 2);
      if ((!results || !results.length) && movie.apiQueryFallback) {
        results = await fetchItunesMovies(movie.apiQueryFallback, 2);
      }
      if (results && results.length > 0) {
        movie.poster = results[0].poster;
        if (!movie.previewUrl && results[0].previewUrl) {
          movie.previewUrl = results[0].previewUrl;
        }
        changed = true;
      }
    } catch (e) {
      // Silencioso: fallback SVG continua funcionando
    }
  };

  await Promise.all(state.movies.map(hydrateItem));

  if (changed) {
    saveState();
    renderMovies();
  }

  // Enriquecer desenhos recomendados
  let recChanged = false;
  await Promise.all(
    RECOMMENDED_CARTOONS.map(async (rec) => {
      if (state.recommendedPosters[rec.id]) {
        rec.poster = state.recommendedPosters[rec.id].poster;
        rec.previewUrl = state.recommendedPosters[rec.id].previewUrl || '';
        return;
      }
      try {
        let results = await fetchItunesMovies(rec.apiQuery || rec.title, 2);
        if ((!results || !results.length) && rec.apiQueryFallback) {
          results = await fetchItunesMovies(rec.apiQueryFallback, 2);
        }
        if (results && results.length > 0) {
          rec.poster = results[0].poster;
          rec.previewUrl = results[0].previewUrl || '';
          state.recommendedPosters[rec.id] = {
            poster: rec.poster,
            previewUrl: rec.previewUrl
          };
          recChanged = true;
        }
      } catch (e) {
        // Fallback SVG
      }
    })
  );

  if (recChanged) {
    saveState();
    renderRecommendedCartoons();
  }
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
            <img src="${posterSrc}" alt="Capa de ${movie.title}" loading="lazy" />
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
            <span class="movie-card-tag">${movie.isCartoon ? '✨ Desenho / Animação' : '🎬 Filme'}</span>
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
// Busca na API de Filmes (UI)
// ==========================================================================
async function handleApiSearch(term) {
  const statusEl = document.getElementById('api-search-status');
  const resultsEl = document.getElementById('api-search-results');
  const query = term.trim();

  if (!query) {
    statusEl.classList.add('hidden');
    resultsEl.classList.add('hidden');
    return;
  }

  statusEl.classList.remove('hidden');
  resultsEl.classList.add('hidden');
  statusEl.innerHTML = `<span>🔎 Buscando "<strong>${query}</strong>" na API de filmes...</span>`;

  try {
    const results = await fetchItunesMovies(query, 6);
    if (!results.length) {
      statusEl.innerHTML = `
        <span>Nenhum filme encontrado para "<strong>${query}</strong>". Tente outro termo ou o nome em inglês.</span>
        <button type="button" class="chip" id="clear-api-results">Fechar</button>
      `;
      document.getElementById('clear-api-results')?.addEventListener('click', clearApiResults);
      return;
    }

    statusEl.innerHTML = `
      <span>Encontramos <strong>${results.length}</strong> resultado(s) para "${query}":</span>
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
            <img src="${movie.poster}" alt="${movie.title}" class="api-result-poster" />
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
      btn.addEventListener('click', () => {
        const movie = results[Number(btn.dataset.addApiIdx)];
        if (!movie) return;
        addMovieToList(movie);
        btn.textContent = '✓ Já na Lista';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-secondary');
        btn.disabled = true;
      });
    });
  } catch (err) {
    console.error(err);
    statusEl.innerHTML = `
      <span>Não foi possível consultar a API agora. Verifique sua conexão e tente novamente.</span>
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
    coupleRating: 0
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
  const coupleStars = document.getElementById('modal-couple-stars');

  if (temporaryMovie) {
    btnWatched.classList.add('hidden');
    btnFav.classList.add('hidden');
    btnRemove.classList.add('hidden');
    coupleStars.innerHTML = '<small style="color:var(--text-muted)">Adicione à lista para avaliar</small>';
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

    renderCoupleStars(movie);
  }

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  refreshIcons();
}

function renderCoupleStars(movie) {
  const container = document.getElementById('modal-couple-stars');
  container.innerHTML = [1, 2, 3, 4, 5]
    .map(
      (n) => `
      <button type="button" class="star-btn ${n <= (movie.coupleRating || 0) ? 'active' : ''}" data-star="${n}" aria-label="Dar nota ${n} de 5">
        ❤️
      </button>
    `
    )
    .join('');

  container.querySelectorAll('.star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      movie.coupleRating = Number(btn.dataset.star);
      saveState();
      renderCoupleStars(movie);
      showToast(`Nota M&M salva: ${movie.coupleRating}/5 ❤️`);
    });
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
          <img src="${posterSrc}" alt="${rec.title}" class="cartoon-poster" loading="lazy" />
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

  // Busca na API
  document.getElementById('movie-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('movie-search-input').value;
    handleApiSearch(val);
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
  renderMovies();
  renderMenu();
  renderRecommendedCartoons();
  renderActivities();
  updateDashboardStats();
  refreshIcons();

  // Buscar capas reais e prévias na API em segundo plano
  hydrateDefaultPosters();
});
