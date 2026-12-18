/**
 * ============================================================================
 * DADOS CENTRALIZADOS DO PORTFÓLIO: DANILO FARIA
 * ============================================================================
 * Edite este arquivo para adicionar novos projetos acadêmicos, campanhas,
 * branding, web ou fotografias sem precisar alterar o layout.
 *
 * COMO ADICIONAR UM NOVO PROJETO ACADÊMICO OU DE PUBLICIDADE:
 *   1. Copie um bloco dentro do array `PROJECTS` abaixo
 *   2. Defina `isAcademic: true` para trabalhos da faculdade (aparece na aba Acadêmico)
 *   3. Preencha `academicInfo` (disciplina, avaliação, docente, equipe) se for acadêmico
 *   4. Opcional: adicione `slides` para exibir a apresentação interativa slide por slide
 */

export type ArchiveCategory = 'todos' | 'urbano' | 'shows' | 'retratos' | 'pb' | 'cor';
export type ProjectCategory =
  | 'todos'
  | 'academico'
  | 'campanhas'
  | 'branding'
  | 'digital';

export interface ProfileData {
  name: string;
  firstLineName: string;
  secondLineName: string;
  city: string;
  country: string;
  availabilityLabel: string;
  tagline: string;
  heroSummary: string;
  heroFrameCode: string;
  heroFrameMeta: string;
  heroPhoto: {
    webp: string;
    jpg: string;
    width: number;
    height: number;
    alt: string;
  };
  email: string;
  behanceHandle: string;
  behanceUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  pinterestHandle: string;
  pinterestUrl: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  whatsappPresetMessage: string;
  bioLead: string;
  bioParagraphs: readonly string[];
  creativeFocus: readonly { label: string; detail: string }[];
  tools: readonly { name: string; role: string }[];
  copyrightYear: string;
}

export interface ArchivePhoto {
  id: string;
  code: string;
  title: string;
  category: Exclude<ArchiveCategory, 'todos'>;
  categories?: readonly Exclude<ArchiveCategory, 'todos'>[];
  categoryLabel: string;
  year: string;
  camera: string;
  lens: string;
  exposure: string;
  location: string;
  context: string;
  webp: string;
  jpg: string;
  width: number;
  height: number;
  aspectClass:
    | 'aspect-[3/4]'
    | 'aspect-[4/5]'
    | 'aspect-[9/16]'
    | 'aspect-[4/3]'
    | 'aspect-[16/10]'
    | 'aspect-square';
}

export interface ProjectSlide {
  webp: string;
  jpg: string;
  width: number;
  height: number;
  title: string;
}

export interface ProjectVideoCase {
  mp4: string;
  posterWebp: string;
  posterJpg: string;
  durationLabel: string;
  title: string;
  subtitle: string;
  downloadFilename: string;
}

export interface ShowreelData {
  title: string;
  subtitle: string;
  badge: string;
  durationLabel: string;
  mp4: string;
  posterWebp: string;
  posterJpg: string;
  downloadFilename: string;
}

export const SHOWREEL: ShowreelData = {
  title: 'Showreel 2026 — Danilo Faria',
  subtitle: 'PUBLICIDADE & PROPAGANDA / DIREÇÃO CRIATIVA / ARQUIVO FOTOGRÁFICO / 1080P 30FPS',
  badge: 'SHOWREEL 2026',
  durationLabel: '0:18',
  mp4: '/videos/danilo-showreel-2026.mp4?v=6',
  posterWebp: '/videos/danilo-showreel-poster.webp?v=6',
  posterJpg: '/videos/danilo-showreel-poster.jpg?v=6',
  downloadFilename: 'Danilo-Faria-Showreel-2026.mp4',
};

export interface AcademicMetadata {
  discipline: string;
  assessment?: string;
  professor?: string;
  team?: string;
}

export interface ProjectCase {
  id: string;
  number: string;
  category: Exclude<ProjectCategory, 'todos'>;
  categoryLabel: string;
  isAcademic?: boolean;
  academicInfo?: AcademicMetadata;
  title: string;
  shortTitle: string;
  year: string;
  client: string;
  role: string;
  contextLabel: string;
  tags: readonly string[];
  summary: string;
  briefing: string;
  insight: string;
  bigIdea: string;
  headlines?: readonly string[];
  mediaChannels: readonly string[];
  paragraphs: readonly string[];
  deliverables: readonly string[];
  cover: {
    webp: string;
    jpg: string;
    width: number;
    height: number;
    alt: string;
  };
  gallery: readonly {
    webp: string;
    jpg: string;
    width: number;
    height: number;
    alt: string;
    caption: string;
  }[];
  /** Slides reais de apresentação (Canva / PDF / Figma) exibidos no visualizador interativo */
  slides?: readonly ProjectSlide[];
  /** Vídeo case animado / comercial em MP4 exibido na aba Vídeo Case do projeto */
  videoCase?: ProjectVideoCase;
  externalUrl?: string;
  externalLabel?: string;
}

export const PROFILE: ProfileData = {
  name: 'Danilo Faria',
  firstLineName: 'Danilo',
  secondLineName: 'Faria',
  city: 'Rio de Janeiro',
  country: 'BR',
  availabilityLabel: 'ESTÁGIO & PROJETOS',
  tagline: 'PUBLICIDADE & PROPAGANDA // DIREÇÃO CRIATIVA, BRANDING & FOTOGRAFIA',
  heroSummary:
    'Campanhas publicitárias, projetos acadêmicos, direção de arte, branding e fotografia urbana com linguagem editorial.',
  heroFrameCode: 'CAPA · 2026',
  heroFrameMeta: 'OMNI FESTIVAL · P&B',
  heroPhoto: {
    webp: '/assets/hero-archive-010.webp',
    jpg: '/assets/hero-archive-010.jpg',
    width: 1200,
    height: 1600,
    alt: 'Palco do Omni Festival em preto e branco com símbolo néon no topo, telão vertical de fumaça radial, feixes de refletores e silhueta do artista diante da plateia',
  },
  email: 'daniloofaria.contato@gmail.com',
  behanceHandle: 'daniloofaria',
  behanceUrl: 'https://www.behance.net/daniloofaria',
  instagramHandle: '@daan.faria',
  instagramUrl: 'https://www.instagram.com/daan.faria/',
  pinterestHandle: '@daanzada',
  pinterestUrl: 'https://br.pinterest.com/daanzada/',
  whatsappDisplay: '(21) 99539-4759',
  whatsappNumber: '5521995394759',
  whatsappPresetMessage:
    'Olá Danilo! Vi seu portfólio de Publicidade & Fotografia e gostaria de conversar sobre um projeto.',
  bioLead:
    'Estudante de Publicidade & Propaganda (2º período — UNISUAM) no Rio de Janeiro unindo pensamento de campanha, semiótica, direção de arte, branding e fotografia autoral.',
  bioParagraphs: [
    'Na faculdade e nos projetos independentes, trabalho do briefing ao desdobramento final: investigação de insight, repertório semiótico, conceito criativo, direção de arte, identidade visual e interfaces web.',
    'Em paralelo, mantenho meu arquivo fotográfico como laboratório constante de enquadramento, luz e cultura urbana, registrando arquitetura, shows independentes e retratos que alimentam meu olhar de direção de arte.',
  ],
  creativeFocus: [
    { label: 'Criação & Campanhas', detail: 'Briefing, insight, semiótica, OOH e ativação' },
    { label: 'Direção de Arte', detail: 'Sistemas visuais, key visuals, paletas e layout editorial' },
    { label: 'Branding & Pitch', detail: 'Identidade visual, arquétipos, moodboards e decks comerciais' },
    { label: 'Social Media & Conteúdo', detail: 'Direção de feed, séries visuais, desdobramentos e formato mobile' },
    { label: 'Fotografia & Web', detail: 'Ensaios urbanos, shows ao vivo e landing pages interativas' },
  ],
  tools: [
    { name: 'Figma', role: 'Key visuals, UI/UX & decks' },
    { name: 'Canva', role: 'Apresentações & protótipos rápidos' },
    { name: 'Photoshop', role: 'Direção de arte, OOH & mockups' },
    { name: 'Lightroom', role: 'Curadoria & tratamento de cor' },
    { name: 'Premiere / CapCut', role: 'Reels, cortes & ritmo de campanha' },
  ],
  copyrightYear: '2026',
};

export const PROJECT_CATEGORIES: readonly { value: ProjectCategory; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'academico', label: 'Acadêmico' },
  { value: 'campanhas', label: 'Campanhas' },
  { value: 'branding', label: 'Branding' },
  { value: 'digital', label: 'Web & UI' },
] as const;

const HAVAIANAS_SLIDES: readonly ProjectSlide[] = [
  {
    webp: '/assets/havaianas-slide-01.webp',
    jpg: '/assets/havaianas-slide-01.jpg',
    width: 1440,
    height: 810,
    title: 'Capa — Campanha Havaianas (Comunicação, Linguagem e Semiótica)',
  },
  {
    webp: '/assets/havaianas-slide-02.webp',
    jpg: '/assets/havaianas-slide-02.jpg',
    width: 1440,
    height: 810,
    title: 'Visão Geral — Briefing da Campanha',
  },
  {
    webp: '/assets/havaianas-slide-03.webp',
    jpg: '/assets/havaianas-slide-03.jpg',
    width: 1440,
    height: 810,
    title: 'Segmentação 1 — Pet Lovers (Perfil, Objetivo e Repertório)',
  },
  {
    webp: '/assets/havaianas-slide-04.webp',
    jpg: '/assets/havaianas-slide-04.jpg',
    width: 1440,
    height: 810,
    title: 'Peças Pet Lover — Cartaz e Social Feed ("Até quem tem quatro patas")',
  },
  {
    webp: '/assets/havaianas-slide-05.webp',
    jpg: '/assets/havaianas-slide-05.jpg',
    width: 1440,
    height: 810,
    title: 'Pet Lover — Elementos da Comunicação (Intencionalidade, Aceitabilidade e Situacionalidade)',
  },
  {
    webp: '/assets/havaianas-slide-06.webp',
    jpg: '/assets/havaianas-slide-06.jpg',
    width: 1440,
    height: 810,
    title: 'Direção de Arte Pet Lover — Paleta de Cores e Tipografia',
  },
  {
    webp: '/assets/havaianas-slide-07.webp',
    jpg: '/assets/havaianas-slide-07.jpg',
    width: 1440,
    height: 810,
    title: 'Recurso Semiótico — Antropomorfismo',
  },
  {
    webp: '/assets/havaianas-slide-08.webp',
    jpg: '/assets/havaianas-slide-08.jpg',
    width: 1440,
    height: 810,
    title: 'Segmentação 2 — Jovens da Geração Z na Praia',
  },
  {
    webp: '/assets/havaianas-slide-09.webp',
    jpg: '/assets/havaianas-slide-09.jpg',
    width: 1440,
    height: 810,
    title: 'Peças Geração Z — Praia e Redes Sociais ("Se tem praia, tem Havaianas")',
  },
  {
    webp: '/assets/havaianas-slide-10.webp',
    jpg: '/assets/havaianas-slide-10.jpg',
    width: 1440,
    height: 810,
    title: 'Direção de Arte Geração Z — Paleta de Cores e Tipografia',
  },
  {
    webp: '/assets/havaianas-slide-11.webp',
    jpg: '/assets/havaianas-slide-11.jpg',
    width: 1440,
    height: 810,
    title: 'Geração Z e Praia — Elementos da Comunicação',
  },
  {
    webp: '/assets/havaianas-slide-12.webp',
    jpg: '/assets/havaianas-slide-12.jpg',
    width: 1440,
    height: 810,
    title: 'Conclusão — Adaptação Semiótica sem Perder Identidade de Marca',
  },
];

const SWABOY_SLIDES: readonly ProjectSlide[] = [
  {
    webp: '/assets/swaboy-slide-01.webp?v=2',
    jpg: '/assets/swaboy-slide-01.jpg?v=2',
    width: 1440,
    height: 810,
    title: '01 / Capa — SWABOY Brand Book & Pitch',
  },
  {
    webp: '/assets/swaboy-slide-02.webp?v=2',
    jpg: '/assets/swaboy-slide-02.jpg?v=2',
    width: 1440,
    height: 810,
    title: '02 / Território Verbal — O que a marca É vs. o que NÃO É',
  },
  {
    webp: '/assets/swaboy-slide-03.webp?v=2',
    jpg: '/assets/swaboy-slide-03.jpg?v=2',
    width: 1440,
    height: 810,
    title: '03 / Branding Persona — Perfil, Tom de Voz & Atmosfera',
  },
  {
    webp: '/assets/swaboy-slide-04.webp?v=2',
    jpg: '/assets/swaboy-slide-04.jpg?v=2',
    width: 1440,
    height: 810,
    title: '04 / Arquétipos da Marca — Criador, Rebelde & Alternativo',
  },
  {
    webp: '/assets/swaboy-slide-05.webp?v=4',
    jpg: '/assets/swaboy-slide-05.jpg?v=4',
    width: 1440,
    height: 810,
    title: '05 / Moodboard Editorial — Cultura de Palco, Streetwear & Alto Contraste',
  },
  {
    webp: '/assets/swaboy-slide-06.webp?v=2',
    jpg: '/assets/swaboy-slide-06.jpg?v=2',
    width: 1440,
    height: 810,
    title: '06 / Sistema Visual — Cartela Monocromática & Tipografia',
  },
  {
    webp: '/assets/swaboy-slide-07.webp?v=2',
    jpg: '/assets/swaboy-slide-07.jpg?v=2',
    width: 1440,
    height: 810,
    title: '07 / Logomarca & Conceito — SWABOY / SB (Agrandir + Bryndan Write)',
  },
  {
    webp: '/assets/swaboy-slide-08.webp?v=2',
    jpg: '/assets/swaboy-slide-08.jpg?v=2',
    width: 1440,
    height: 810,
    title: '08 / Aplicação Tátil — Papelaria & Cartão de Visita',
  },
  {
    webp: '/assets/swaboy-slide-09.webp?v=2',
    jpg: '/assets/swaboy-slide-09.jpg?v=2',
    width: 1440,
    height: 810,
    title: '09 / Aplicação Têxtil — Estampa & Etiqueta em Tecido',
  },
  {
    webp: '/assets/swaboy-slide-10.webp?v=2',
    jpg: '/assets/swaboy-slide-10.jpg?v=2',
    width: 1440,
    height: 810,
    title: '10 / Presença Digital — Instagram @swaboy ("100% MOLHO")',
  },
];

export const PROJECTS: readonly ProjectCase[] = [
  {
    id: 'academico-campanha-havaianas',
    number: '01',
    category: 'campanhas',
    categoryLabel: 'Campanha Acadêmica',
    isAcademic: true,
    academicInfo: {
      discipline: 'Comunicação, Linguagem e Semiótica',
      assessment: 'Avaliação Formadora 4',
      professor: 'Luciana Roxo',
      team: 'Eduarda, Manuela e Danilo Faria',
    },
    title: 'Campanha Havaianas: Adaptação Semiótica para Dois Públicos',
    shortTitle: 'Campanha Havaianas — Pet Lovers & Geração Z',
    year: '2026',
    client: 'Havaianas (Estudo Acadêmico)',
    role: 'Planejamento Semiótico & Direção de Arte',
    contextLabel: 'Comunicação, Linguagem e Semiótica',
    tags: ['Acadêmico', 'Campanha', 'Semiótica', 'Direção de Arte'],
    summary:
      'Adaptação completa de linguagem verbal e visual das Sandálias Havaianas para dois repertórios opostos: Pet Lovers (afeto e antropomorfismo) e Geração Z na Praia (energia e cultura digital).',
    briefing:
      'Demonstrar a versatilidade das Sandálias Havaianas em qualquer rotina, contexto ou estilo de vida, adaptando uma mesma marca para dois públicos distintos sem perder sua identidade.',
    insight:
      'Enquanto tutores de pets respondem ao afeto, humor visual e repertório familiar, a Geração Z (18–25) se conecta por dinamismo, gírias digitais e estética imediata de verão nas redes.',
    bigIdea:
      'Uma mesma marca, dois códigos culturais: o domínio de Intencionalidade, Aceitabilidade e Situacionalidade permite transformar paleta, tipografia e linguagem visual sem perder a assinatura Havaianas.',
    headlines: [
      'Até quem tem quatro patas tem seu par favorito!',
      'Quando você é Pet Lover... Seu neném também usa Havaianas!',
      'Se tem praia, tem Havaianas. Melhor vibe impossível!',
      'as bb só quer ir pra praia de havaianas',
    ],
    mediaChannels: ['Cartazes & Key Visuals', 'Instagram Feed & Stories', 'Reels & TikTok'],
    paragraphs: [
      'Desenvolvido na disciplina de Comunicação, Linguagem e Semiótica (Avaliação Formadora 4, Profª Luciana Roxo) em grupo com Eduarda e Manuela, o projeto analisa como uma marca icônica adapta seus signos verbais e visuais conforme o repertório cultural de cada audiência.',
      'Na frente Pet Lovers, aplicamos o recurso do antropomorfismo, diminutivos afetivos ("neném", "quatro patas"), paleta quente/acolhedora (#540C10, #D32F2F, #B3D4FF, #FFF3E0) e tipografia lúdica (Spicy Noodle + Yu Gothic UI) para aproximar o produto do cotidiano entre tutores e animais.',
      'Na frente Geração Z na Praia, mudamos completamente o ritmo: paleta solar saturada (#E6004F, #F01D2C, #F2C230), linguagem nativa de redes sociais ("vibe", "rolê", "as bb") e cenas de praia e amizade pensadas para consumo rápido em Reels, TikTok e Instagram.',
    ],
    deliverables: [
      'Análise Semiótica (Intencionalidade, Aceitabilidade e Situacionalidade)',
      'Duas Direções de Arte (Paletas & Tipografias)',
      'Peças de Campanha Pet Lover & Geração Z',
      'Apresentação Completa (12 Slides)',
    ],
    cover: {
      webp: '/assets/havaianas-slide-04.webp',
      jpg: '/assets/havaianas-slide-04.jpg',
      width: 1440,
      height: 810,
      alt: 'Key Visual da campanha Havaianas Pet Lover: cartaz "Até quem tem quatro patas tem seu par favorito!" e mockup de Instagram',
    },
    gallery: [
      {
        webp: '/assets/havaianas-slide-04.webp',
        jpg: '/assets/havaianas-slide-04.jpg',
        width: 1440,
        height: 810,
        alt: 'Peças da campanha Havaianas Pet Lover para cartaz e Instagram',
        caption: 'SLIDE 04 / PEÇAS PET LOVER (CARTAZ & SOCIAL)',
      },
      {
        webp: '/assets/havaianas-slide-09.webp',
        jpg: '/assets/havaianas-slide-09.jpg',
        width: 1440,
        height: 810,
        alt: 'Peças da campanha Havaianas Geração Z na Praia para cartaz e redes sociais',
        caption: 'SLIDE 09 / PEÇAS GERAÇÃO Z NA PRAIA',
      },
      {
        webp: '/assets/havaianas-slide-07.webp',
        jpg: '/assets/havaianas-slide-07.jpg',
        width: 1440,
        height: 810,
        alt: 'Slide de estudo semiótico sobre antropomorfismo na comunicação publicitária',
        caption: 'SLIDE 07 / ESTUDO SEMIÓTICO DE ANTROPOMORFISMO',
      },
    ],
    slides: HAVAIANAS_SLIDES,
    videoCase: {
      mp4: '/videos/havaianas-video-case.mp4?v=2',
      posterWebp: '/videos/havaianas-video-poster.webp',
      posterJpg: '/videos/havaianas-video-poster.jpg',
      durationLabel: '0:24',
      title: 'Vídeo Case: Campanha Havaianas (Pet Lovers & Geração Z)',
      subtitle: 'COMUNICAÇÃO, LINGUAGEM E SEMIÓTICA · EDUARDA, MANUELA E DANILO FARIA · 1080P',
      downloadFilename: 'Danilo-Faria-Video-Case-Havaianas-2026.mp4',
    },
  },
  {
    id: 'branding-swaboy-pitch',
    number: '02',
    category: 'branding',
    categoryLabel: 'Branding & Pitch',
    isAcademic: true,
    academicInfo: {
      discipline: 'Oficina 2 — Do Post ao Pitch (Criação de Marca & Visual)',
      assessment: 'Catálogo de Produtos de Oficinas',
      team: 'Danilo Faria',
    },
    title: 'SWABOY: Identidade Visual, Branding Persona & Pitch',
    shortTitle: 'SWABOY — Branding & Pitch Streetwear',
    year: '2026',
    client: 'SWABOY (Oficina Do Post ao Pitch)',
    role: 'Estratégia de Marca, Identidade Visual, Direção de Arte & Pitch',
    contextLabel: 'Criação de Marca & Moda Urbana',
    tags: ['Branding', 'Pitch', 'Streetwear', 'Identidade Visual'],
    summary:
      'Construção completa da marca autoral de streetwear SWABOY: território verbal, persona, arquétipos (Criador, Rebelde e Alternativo), moodboard, paleta monocromática, tipografia e mockups reais.',
    briefing:
      'Desenvolver do zero uma marca de moda urbana com personalidade forte e discurso autêntico, fugindo dos clichês genéricos de streetwear.',
    insight:
      'Quem consome streetwear alternativo rejeita o genérico e busca códigos culturais próprios ("og", "100% molho", "sauce") aliados a um visual limpo, monocromático e marcante.',
    bigIdea:
      '“100% Molho — Streetwear Exclusivo”. Uma identidade rebelde e autêntica construída na imperfeição humana da tipografia Agrandir com o toque artesanal da Bryndan Write.',
    headlines: [
      'OG · For swag people · Authentic.',
      '100% MOLHO | streetwear exclusivo.',
      'Não é pra qualquer um. Não é genérica.',
    ],
    mediaChannels: ['Identidade & Monograma SB', 'Cartões & Aplicações Têxteis', 'Instagram (@swaboy) & Pitch Deck'],
    paragraphs: [
      'Criado na Oficina 2 do projeto Do Post ao Pitch (Criação de Marca, Marketing Sensorial e Visual), o case estruturou primeiro a estratégia verbal da SWABOY: o que a marca é ("og", "for swag people", "authentic") e o que ela recusa ser ("pra qualquer um", "genérica", "sem personalidade").',
      'Mapeamos a Branding Persona (tom informal com gírias urbanas e referências gringas), os três arquétipos centrais (Criador, Rebelde e Alternativo), o moodboard fotográfico em alto contraste e a paleta monocromática de cinco tons do preto absoluto ao branco.',
      'A logomarca combina a tipografia Agrandir (celebrando formas levemente desalinhadas e cheias de personalidade) com a assinatura Bryndan Write para o toque artesanal, desdobrada no monograma SB, cartões de visita, aplicação têxtil e perfil no Instagram.',
    ],
    deliverables: [
      'Território Verbal, Branding Persona & Arquétipos',
      'Moodboard, Cartela Monocromática & Sistema Tipográfico',
      'Logomarca SWABOY & Monograma SB',
      'Mockups de Papelaria, Tecido & Instagram (10 Slides)',
    ],
    cover: {
      webp: '/assets/swaboy-slide-01.webp?v=2',
      jpg: '/assets/swaboy-slide-01.jpg?v=2',
      width: 1440,
      height: 810,
      alt: 'Capa do Brand Book SWABOY sobre mockup de cartões de visita minimalistas com monograma SB',
    },
    gallery: [
      {
        webp: '/assets/swaboy-slide-07.webp?v=2',
        jpg: '/assets/swaboy-slide-07.jpg?v=2',
        width: 1440,
        height: 810,
        alt: 'Logomarca SWABOY, monograma SB e justificativa tipográfica (Agrandir + Bryndan Write)',
        caption: 'FIG 01 / LOGOMARCA SWABOY / SB & CONCEITO',
      },
      {
        webp: '/assets/swaboy-slide-05.webp?v=4',
        jpg: '/assets/swaboy-slide-05.jpg?v=4',
        width: 1440,
        height: 810,
        alt: 'Moodboard monocromático de moda urbana, palco e cultura streetwear da SWABOY',
        caption: 'FIG 02 / MOODBOARD EDITORIAL & CULTURA DE PALCO',
      },
      {
        webp: '/assets/swaboy-slide-10.webp?v=2',
        jpg: '/assets/swaboy-slide-10.jpg?v=2',
        width: 1440,
        height: 810,
        alt: 'Desdobramento do perfil de Instagram @swaboy com bio 100% MOLHO',
        caption: 'FIG 03 / DESDOBRAMENTO DIGITAL (@SWABOY)',
      },
    ],
    slides: SWABOY_SLIDES,
    videoCase: {
      mp4: '/videos/swaboy-video-case.mp4?v=2',
      posterWebp: '/videos/swaboy-video-poster.webp',
      posterJpg: '/videos/swaboy-video-poster.jpg',
      durationLabel: '0:20',
      title: 'Vídeo Case: SWABOY (Brand Book & Pitch)',
      subtitle: 'OFICINA 2 · DO POST AO PITCH · IDENTIDADE VISUAL P&B · 1080P',
      downloadFilename: 'Danilo-Faria-Video-Case-SWABOY-2026.mp4',
    },
  },
  {
    id: 'digital-adriana-fonoaudiologa',
    number: '03',
    category: 'digital',
    categoryLabel: 'Web Design & UI/UX',
    title: 'Adriana Faria Coutinho: Site & Experiência Digital Clínica',
    shortTitle: 'Adriana Faria — Web Design & UI/UX',
    year: '2026',
    client: 'Adriana Faria Coutinho (CRFa 1-12016)',
    role: 'Web Design, UI/UX, Direção Criativa & Front-End',
    contextLabel: 'Produto Digital Publicado',
    tags: ['Web Design', 'UI/UX', 'Liquid Glass', 'Cloudflare Pages'],
    summary:
      'Site real no ar criado para a fonoaudióloga, psicomotricista e especialista em educação especial Adriana Faria Coutinho, unindo acolhimento visual, quiz interativo de triagem, guia lúdico e agendamento direto no WhatsApp.',
    briefing:
      'Traduzir 17 anos de experiência clínica em Fonoaudiologia, Psicomotricidade e Educação Especial no Rio de Janeiro em uma presença digital calorosa, confiável e fácil para pais e famílias agendarem avaliação.',
    insight:
      'Muitas famílias chegam inseguras sem saber qual área procurar primeiro. Um quiz curto de 3 perguntas e um guia prático de brincadeiras criam vínculo antes mesmo da primeira mensagem.',
    bigIdea:
      '“Comunicação, movimento e escuta afetiva.” Estética mineral acolhedora com controles táteis em Liquid Glass, áudio suave nativo e conversão sem fricção direto para o WhatsApp.',
    headlines: [
      'Comunicação, movimento e escuta afetiva.',
      '17+ anos transformando fala, movimento e autonomia.',
      'Qual atendimento faz sentido? Responda 3 perguntas rápidas e leve tudo pronto para o WhatsApp.',
    ],
    mediaChannels: ['Landing Page Responsiva (Cloudflare Pages)', 'Quiz Interativo & Guia PDF', 'Conversão WhatsApp & SEO Local'],
    paragraphs: [
      'Desenvolvido e publicado para minha tia, a fonoaudióloga Adriana Faria Coutinho (CRFa 1-12016), o projeto partiu da paleta afetiva dos destaques reais do Instagram dela: papel mineral claro (#FAFBF9), azul-água suave (#C0E6E7), amarelo manteiga (#F8F0BF) e verde clínico (#164A4D).',
      'A interface combina tipografia expressiva (Bricolage Grotesque + DM Sans), componentes táteis em Liquid Glass WebGL2, micro-áudio acústico aconchegante (Web Audio API), exercício guiado de respiração em Canvas e um Bento interativo com quiz de 3 perguntas e checklist imprimível de brincadeiras.',
      'Na engenharia e SEO, o site foi publicado na Cloudflare Pages com imagens WebP, Schema.org MedicalBusiness completo, avaliação 5,0 estrelas do Google e agendamento inteligente que já monta a mensagem pronta para o WhatsApp.',
    ],
    deliverables: [
      'Design System, Paleta & Direção de Arte Editorial',
      'Quiz de Triagem + Guia Interativo & Modal de Respiração',
      'Implementação React 19 + Liquid Glass WebGL2 + Web Audio',
      'SEO Local (Schema.org), OG Card & Deploy Cloudflare Pages',
    ],
    cover: {
      webp: '/assets/adriana-web-01-hero.webp',
      jpg: '/assets/adriana-web-01-hero.jpg',
      width: 1440,
      height: 900,
      alt: 'Tela inicial publicada do site Adriana Faria Coutinho (Fonoaudiologia, Psicomotricidade e Educação Especial)',
    },
    gallery: [
      {
        webp: '/assets/adriana-web-01-hero.webp',
        jpg: '/assets/adriana-web-01-hero.jpg',
        width: 1440,
        height: 900,
        alt: 'Hero editorial do site Adriana Faria Coutinho com ilustração autoral e destaque 17+ anos',
        caption: 'FIG 01 / HERO EDITORIAL & PROPOSTA DE VALOR',
      },
      {
        webp: '/assets/adriana-web-02-bento.webp',
        jpg: '/assets/adriana-web-02-bento.jpg',
        width: 1440,
        height: 900,
        alt: 'Bento interativo com Quiz de 3 perguntas, três áreas integradas e guia Presentinho',
        caption: 'FIG 02 / QUIZ INTERATIVO DE TRIAGEM & BENTO DE ÁREAS',
      },
      {
        webp: '/assets/adriana-web-03-about.webp',
        jpg: '/assets/adriana-web-03-about.jpg',
        width: 1440,
        height: 700,
        alt: 'Seção de história clínica com retrato real da Adriana Faria Coutinho e abas de processo',
        caption: 'FIG 03 / HISTÓRIA CLÍNICA, PROCESSO & RELATOS REAIS',
      },
    ],
    externalUrl: 'https://adrianafonoaudiologa.pages.dev/',
    externalLabel: 'Visitar site ao vivo',
  },
];

export const ARCHIVE_CATEGORIES: readonly { value: ArchiveCategory; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'urbano', label: 'Urbano & Paisagem' },
  { value: 'shows', label: 'Shows & Palco' },
  { value: 'retratos', label: 'Retratos' },
  { value: 'pb', label: 'P&B' },
  { value: 'cor', label: 'Cor' },
] as const;

export const ARCHIVE_PHOTOS: readonly ArchivePhoto[] = [
  {
    id: 'frame-08',
    code: 'ARC 01',
    title: 'Fachada Via Music Hall',
    category: 'urbano',
    categories: ['urbano', 'shows', 'pb'],
    categoryLabel: 'Urbano & Shows · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Arquitetura · Noturna',
    exposure: 'P&B · Alto Contraste',
    location: 'Via Music Hall — Rio de Janeiro, BR',
    context:
      'Enquadramento frontal simétrico da fachada noturna do Via Music Hall em preto e branco, destacando o letreiro iluminado, as linhas geométricas de néon e o movimento na entrada.',
    webp: '/assets/archive-real-08.webp',
    jpg: '/assets/archive-real-08.jpg',
    width: 1500,
    height: 2000,
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'frame-01',
    code: 'ARC 02',
    title: 'Feixes no Palco',
    category: 'shows',
    categories: ['shows', 'pb'],
    categoryLabel: 'Shows & Palco · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Palco · Ao Vivo',
    exposure: 'P&B · Alto Contraste',
    location: 'Via Music Hall — Rio de Janeiro, BR',
    context:
      'Registro ao vivo direto da plateia com feixes de refletores diagonais, painel em chamas e silhuetas em primeiro plano.',
    webp: '/assets/archive-real-01.webp',
    jpg: '/assets/archive-real-01.jpg',
    width: 1200,
    height: 1600,
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'frame-02',
    code: 'ARC 03',
    title: 'Cenografia & Névoa',
    category: 'shows',
    categories: ['shows', 'pb'],
    categoryLabel: 'Shows & Palco · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Palco · Ao Vivo',
    exposure: 'P&B · Alto Contraste',
    location: 'Via Music Hall — Rio de Janeiro, BR',
    context:
      'Enquadramento amplo da cenografia suspensa e do céu em projeção, equilibrando luz dura dos refletores com textura atmosférica.',
    webp: '/assets/archive-real-02.webp',
    jpg: '/assets/archive-real-02.jpg',
    width: 1200,
    height: 1600,
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'frame-03',
    code: 'ARC 04',
    title: 'Horizonte & Areia',
    category: 'urbano',
    categories: ['urbano', 'pb'],
    categoryLabel: 'Urbano & Paisagem · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Paisagem · Litoral',
    exposure: 'P&B · Alto Contraste',
    location: 'Recreio — Rio de Janeiro, BR',
    context:
      'Estudo minimalista em preto e branco equilibrando céu liso em espaço negativo, silhueta costeira ao fundo e textura dura da areia em primeiro plano.',
    webp: '/assets/archive-real-07.webp',
    jpg: '/assets/archive-real-07.jpg',
    width: 1500,
    height: 2000,
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'frame-04',
    code: 'ARC 05',
    title: 'Cúpula & Quadra',
    category: 'urbano',
    categories: ['urbano', 'pb'],
    categoryLabel: 'Urbano & Paisagem · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Arquitetura · Arena',
    exposure: 'P&B · Alto Contraste',
    location: 'Maracanãzinho — Rio de Janeiro, BR',
    context:
      'Geometria radial da cúpula brutalista do Maracanãzinho enquadrando a quadra iluminada em contraste dramático preto e branco.',
    webp: '/assets/archive-real-06.webp',
    jpg: '/assets/archive-real-06.jpg',
    width: 1170,
    height: 2080,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'frame-05',
    code: 'ARC 06',
    title: 'Retrato sob Refletores',
    category: 'pb',
    categories: ['shows', 'retratos', 'pb'],
    categoryLabel: 'Shows & Palco · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Retrato · Palco',
    exposure: 'P&B · Alto Contraste',
    location: 'Espaço Hall — Rio de Janeiro, BR',
    context:
      'Retrato fechado de palco em preto e branco com quatro focos de luz recortando expressão, textura metálica e gesto vertical.',
    webp: '/assets/archive-real-05.webp',
    jpg: '/assets/archive-real-05.jpg',
    width: 847,
    height: 1600,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'frame-06',
    code: 'ARC 07',
    title: 'Silhueta na Nuvem',
    category: 'pb',
    categories: ['shows', 'pb'],
    categoryLabel: 'Shows & Palco · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Contraluz · Palco',
    exposure: 'P&B · Silhueta',
    location: 'Espaço Hall — Rio de Janeiro, BR',
    context:
      'Estudo de contraste extremo em preto e branco, reduzindo a figura humana a recorte puro contra a parede iluminada de fumaça.',
    webp: '/assets/archive-real-04.webp',
    jpg: '/assets/archive-real-04.jpg',
    width: 898,
    height: 1600,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'frame-07',
    code: 'ARC 08',
    title: 'Fumaça & Clímax',
    category: 'shows',
    categories: ['shows', 'pb'],
    categoryLabel: 'Shows & Palco · P&B',
    year: '2026',
    camera: 'Arquivo Autoral',
    lens: 'Palco · Ao Vivo',
    exposure: 'P&B · Alto Contraste',
    location: 'Espaço Hall — Rio de Janeiro, BR',
    context:
      'Ângulo contra-plongée congelando o gesto no palco entre duas colunas de fumaça branca e a estrutura metálica superior.',
    webp: '/assets/archive-real-03.webp',
    jpg: '/assets/archive-real-03.jpg',
    width: 900,
    height: 1600,
    aspectClass: 'aspect-[9/16]',
  },
];

