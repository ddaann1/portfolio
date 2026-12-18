import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ArchiveCategory, ArchivePhoto, ProjectCase, ProjectCategory } from '@/data/portfolio';

export type Language = 'pt' | 'en';

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'pt',
  setLang: () => {},
  toggleLang: () => {},
});

const STORAGE_KEY = 'danilofaria-lang';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'pt';
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'pt') return q;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'pt') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'pt';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Language = prev === 'pt' ? 'en' : 'pt';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
    document.title =
      lang === 'en'
        ? 'Danilo Faria — Advertising, Photography & Visual Archive'
        : 'Danilo Faria — Publicidade, Fotografia & Arquivo Visual';
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, toggleLang }), [lang, setLang, toggleLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

export const UI_COPY = {
  pt: {
    skipLink: 'Ir para o conteúdo',
    nav: {
      projetos: 'Publicidade',
      arquivo: 'Fotografia',
      sobre: 'Sobre',
      contato: 'Contato',
    },
    header: {
      navAria: 'Navegação principal',
      statusAria: 'Localização e disponibilidade',
      availability: 'ESTÁGIO & PROJETOS',
      searchLabel: 'Buscar no portfólio (Ctrl+K)',
      soundOn: 'Desativar som tátil',
      soundOff: 'Ativar som tátil',
      langLabel: 'Alternar idioma (Português / Inglês)',
      heroExpandPrefix: 'Ampliar fotografia em destaque',
    },
    hero: {
      tagline: 'PUBLICIDADE & PROPAGANDA // DIREÇÃO CRIATIVA, BRANDING & FOTOGRAFIA',
      portfolioYear: 'PORTFÓLIO 2026',
      summary:
        'Campanhas publicitárias, projetos acadêmicos, direção de arte, branding e fotografia autoral com linguagem editorial.',
      primaryCta: 'Projetos de Publicidade',
      secondaryCta: 'Arquivo Fotográfico',
      frameCode: 'CAPA · 2026',
      frameMeta: 'OMNI FESTIVAL · P&B',
      photoTitle: 'Palco & Monólito',
      photoCategory: 'Shows & Palco · P&B',
      photoCamera: 'Arquivo Autoral',
      photoLens: 'Palco · Ao Vivo',
      photoExposure: 'P&B · Alto Contraste',
      photoContext:
        'Enquadramento frontal simétrico no Omni Festival em preto e branco destacando o símbolo em néon no topo, o telão vertical com feixes radiais e a presença do artista diante da plateia.',
    },
    projects: {
      eyebrow: '01 / PUBLICIDADE & PROPAGANDA',
      titleBeforeAmp: 'Campanhas, Branding ',
      titleAfterAmp: ' Cases',
      viewSpatial: '3D Espacial',
      viewGrid: 'Grade Editorial',
      caseSingular: 'CASE',
      casePlural: 'CASES',
      openCase: 'Abrir case',
      openCaseTitle: 'Abrir Case',
      openCaseAria: 'Abrir case study',
      academicBadge: 'ACADÊMICO',
      videoBadge: 'VÍDEO',
      videoLabel: 'Vídeo',
      slidesLabel: 'slides',
      slidesAndVideo: (n: number) => `${n} slides · Vídeo`,
      viewSlides: (n: number) => `Ver ${n} slides`,
      watchVideo: (dur: string) => `Assistir vídeo (${dur})`,
      filterAria: 'Filtrar projetos de Publicidade e Propaganda',
      viewModeAria: 'Modo de visualização dos projetos',
      gridAria: 'Cases de Publicidade e Propaganda',
      deckAria:
        'Galeria 3D de projetos de Publicidade e Propaganda. Use setas esquerda/direita ou arraste para navegar, Enter para abrir o case.',
      deckCue: 'ARRASTE PARA O LADO OU CLIQUE NO CASE',
      deckSelectAria: 'Selecionar case',
      deckGoTo: 'Ir para',
      deckPrev: 'Projeto anterior',
      deckNext: 'Próximo projeto',
      empty: 'Nenhum case encontrado nesta categoria.',
    },
    archive: {
      eyebrow: '02 / ARQUIVO FOTOGRÁFICO',
      title: 'Olhar Fotográfico',
      viewSpatial: '3D Espacial',
      viewGrid: 'Folha Masonry',
      photoSingular: 'FOTO',
      photoPlural: 'FOTOS',
      expandLabel: 'Ampliar',
      expandAriaPrefix: 'Ampliar foto',
      filterAria: 'Filtrar fotografias por categoria',
      viewModeAria: 'Modo de visualização',
      gridAria: 'Galeria de fotografias',
      deckAria:
        'Galeria espacial 3D de fotografias. Use setas esquerda/direita ou arraste para navegar, Enter para ampliar.',
      deckCue: 'ARRASTE PARA O LADO OU CLIQUE NA FOTO',
      deckSelectAria: 'Selecionar fotografia',
      deckGoTo: 'Ir para',
      deckPrev: 'Foto anterior',
      deckNext: 'Próxima foto',
    },
    caseModal: {
      viewFormatAria: 'Formato de visualização',
      tabSlides: (n: number) => `Slides (${n})`,
      tabVideo: 'Vídeo',
      tabCase: 'Case',
      fullscreen: 'Tela cheia',
      shrink: 'Reduzir',
      expand: 'Expandir',
      fullscreenSlidesAria: 'Abrir apresentação em tela cheia (F)',
      fullscreenVideoAria: 'Abrir vídeo em tela cheia',
      shrinkAria: 'Reduzir janela do case',
      expandAria: 'Expandir janela do case',
      closeAria: 'Fechar case study',
      loadingVideo: 'CARREGANDO VÍDEO 1080P...',
      videoError: 'ERRO AO CARREGAR O VÍDEO CASE.',
      retry: 'Tentar novamente',
      openSlideFsAria: (n: number) => `Abrir slide ${n} em tela cheia`,
      thumbsAria: 'Miniaturas dos slides',
      goToSlideAria: (n: number, title: string) => `Ir para slide ${n}: ${title}`,
      goToSlideShortAria: (n: number) => `Ir para slide ${n}`,
      pitchSlide1: 'SLIDE 01 / 04 — KEY VISUAL & BIG IDEA',
      pitchSlide2: 'SLIDE 02 / 04 — BRIEFING & INSIGHT',
      pitchSlide3: 'SLIDE 03 / 04 — FRASES-CHAVE, MÍDIA & ENTREGAS',
      pitchSlide4: 'SLIDE 04 / 04 — DESDOBRAMENTO VISUAL',
      briefingLabel: 'BRIEFING',
      insightLabel: 'INSIGHT',
      arrowsHint: 'USE AS SETAS ← → OU OS BOTÕES',
      prevSlide: 'Slide anterior',
      nextSlide: 'Próximo slide',
      disciplineLabel: 'DISCIPLINA',
      teamProfessorLabel: 'EQUIPE & DOCENTE',
      individual: 'Individual',
      professorPrefix: 'Profª',
      stepBriefing: '01 / BRIEFING',
      stepInsight: '02 / INSIGHT',
      stepBigIdea: '03 / BIG IDEA & CONCEITO',
      keyLinesLabel: 'Frases-Chave & Chamadas',
      processLabel: 'Desenvolvimento & Processo',
      deliverablesLabel: 'Entregas & Escopo',
      channelsLabel: 'Canais & Mídia',
      galleryLabel: 'Peças & Galeria do Projeto',
      downloadMp4: (dur: string) => `Baixar MP4 (${dur})`,
      openLinkFallback: 'Abrir link',
      theaterAriaPrefix: 'Apresentação em tela cheia',
      exitMonitorFsAria: 'Sair da tela cheia do monitor',
      enterMonitorFsAria: 'Tela cheia do monitor (F)',
      windowMode: 'Janela',
      monitorFs: 'Monitor cheio',
      exitTheaterAria: 'Sair do modo apresentação (ESC)',
      exit: 'Sair',
      swipeHint: 'DESLIZE OU USE AS SETAS',
      quickNavAria: 'Navegação rápida dos slides',
    },
    lightbox: {
      dialogAriaPrefix: 'Visualização ampliada',
      backdropCloseAria: 'Fechar visualização ao clicar no fundo',
      of: 'de',
      closeAria: 'Fechar visualização (ESC)',
      prevPhoto: 'Foto anterior',
      nextPhoto: 'Próxima foto',
    },
    about: {
      eyebrow: '03 / SOBRE',
      title: 'Olhar fotográfico, pensamento de marca.',
      profileLabel: 'PERFIL',
      bioLead:
        'Estudante de Publicidade & Propaganda (2º período — UNISUAM) no Rio de Janeiro unindo pensamento de campanha, semiótica, direção de arte, branding e fotografia autoral.',
      bioParagraphs: [
        'Na faculdade e nos projetos independentes, trabalho do briefing ao desdobramento final: investigação de insight, repertório semiótico, conceito criativo, direção de arte, identidade visual e interfaces web.',
        'Em paralelo, mantenho meu arquivo fotográfico como laboratório constante de enquadramento, luz e cultura urbana, registrando arquitetura, shows independentes e retratos que alimentam meu olhar de direção de arte.',
      ],
      focusLabel: 'FOCO CRIATIVO',
      creativeFocus: [
        { label: 'Criação & Campanhas', detail: 'Briefing, insight, semiótica, OOH e ativação' },
        { label: 'Direção de Arte', detail: 'Sistemas visuais, key visuals, paletas e layout editorial' },
        { label: 'Branding & Pitch', detail: 'Identidade visual, arquétipos, moodboards e decks comerciais' },
        { label: 'Social Media & Conteúdo', detail: 'Direção de feed, séries visuais, desdobramentos e formato mobile' },
        { label: 'Fotografia & Web', detail: 'Ensaios urbanos, shows ao vivo e landing pages interativas' },
      ],
      toolsLabel: 'FERRAMENTAS',
      tools: [
        { name: 'Figma', role: 'Key visuals, UI/UX & decks' },
        { name: 'Canva', role: 'Apresentações & protótipos rápidos' },
        { name: 'Photoshop', role: 'Direção de arte, OOH & mockups' },
        { name: 'Lightroom', role: 'Curadoria & tratamento de cor' },
        { name: 'Premiere / CapCut', role: 'Reels, cortes & ritmo de campanha' },
      ],
      baseLabel: 'BASE & STATUS',
      baseDesc:
        'Disponível para estágio em agência, projetos de direção de arte, branding e cobertura fotográfica autoral no Rio de Janeiro ou remoto.',
      startConversation: 'Iniciar conversa',
    },
    pipeline: {
      eyebrow: 'PROCESSO CRIATIVO',
      title: 'Do briefing ao sistema publicado',
      hint: 'CLIQUE EM UMA ETAPA',
      stepPrefix: 'ETAPA',
      stages: [
        {
          id: 'briefing',
          step: '01',
          title: 'Briefing & Semiótica',
          subtitle: 'Problema, público & repertório',
          tools: ['Pesquisa Cultural', 'Análise Semiótica'],
          output: 'Mapeamento do código visual e cultural de cada audiência antes de rabiscar qualquer peça.',
        },
        {
          id: 'concept',
          step: '02',
          title: 'Insight & Conceito',
          subtitle: 'Big idea, persona & posicionamento',
          tools: ['Branding Persona', 'Arquétipos'],
          output: 'Definição do conflito criativo, arquétipos e pilares estratégicos da campanha ou marca.',
        },
        {
          id: 'direction',
          step: '03',
          title: 'Direção de Arte',
          subtitle: 'Sistema visual, key visuals & layout',
          tools: ['Figma', 'Photoshop', 'Canva'],
          output: 'Paleta, tipografia, moodboard editorial, identidade visual e peças OOH/social consistentes.',
        },
        {
          id: 'delivery',
          step: '04',
          title: 'Entrega & Fotografia',
          subtitle: 'Pitch deck, motion, foto & web',
          tools: ['Lightroom', 'Premiere / CapCut', 'Web'],
          output: 'Apresentações executivas, vídeos case em 1080p, curadoria fotográfica e sites publicados.',
        },
      ],
    },
    contact: {
      eyebrow: '04 / CONTATO',
      title: 'Vamos criar algo juntos?',
      directEmail: 'E-MAIL DIRETO',
      copyEmail: 'Copiar e-mail',
      copied: 'Copiado!',
      whatsappBtn: 'Chamar no WhatsApp',
      whatsappTopicsLabel: 'Selecionar assunto para o WhatsApp',
      whatsappTopics: [
        {
          id: 'estagio',
          label: 'Estágio',
          message:
            'Olá Danilo! Vi seu portfólio e gostaria de conversar sobre uma oportunidade de estágio.',
        },
        {
          id: 'branding',
          label: 'Branding',
          message:
            'Olá Danilo! Vi seus projetos de publicidade e branding e gostaria de conversar sobre uma campanha ou identidade visual.',
        },
        {
          id: 'fotografia',
          label: 'Fotografia',
          message:
            'Olá Danilo! Vi seu arquivo fotográfico e gostaria de conversar sobre um ensaio ou projeto de fotografia.',
        },
      ],
      clockAriaPrefix: 'Horário local em',
      rights: 'TODOS OS DIREITOS RESERVADOS',
      top: 'TOPO',
    },
    cmdk: {
      dialogAria: 'Buscar no portfólio',
      closeBackdropAria: 'Fechar busca',
      closeEscAria: 'Fechar busca (ESC)',
      resultsAria: 'Resultados da busca',
      placeholder: 'Buscar case, foto ou e-mail...',
      sectionGroup: 'Seção',
      secProjects: 'Publicidade & Propaganda',
      secArchive: 'Arquivo Fotográfico',
      secAbout: 'Sobre & Processo',
      secContact: 'Contato',
      copyEmailLabel: 'Copiar e-mail de contato',
      soundDisable: 'Desativar som tátil',
      soundEnable: 'Ativar som tátil',
      heroPhotoLabel: 'Ampliar foto destaque da capa',
      heroHint: 'CAPA',
      actionGroup: 'Ação',
      photoGroup: 'Foto',
      academicGroup: 'Acadêmico',
      caseGroup: 'Case',
      noResults: 'Nenhum resultado para',
      clearSearch: 'Limpar busca',
      footerHint: 'DIGITE PARA BUSCAR EM CASES, FOTOS E AÇÕES',
      escClose: 'ESC FECHAR',
    },
    toast: {
      emailCopied: 'E-mail copiado para a área de transferência.',
      emailManualPrefix: 'Copie manualmente',
      emailFallbackPrefix: 'E-mail',
    },
    projectCategories: {
      todos: 'Todos',
      academico: 'Acadêmico',
      campanhas: 'Campanhas',
      branding: 'Branding',
      digital: 'Web & UI',
    } as Record<ProjectCategory, string>,
    archiveCategories: {
      todos: 'Todos',
      urbano: 'Urbano & Paisagem',
      shows: 'Shows & Palco',
      retratos: 'Retratos',
      pb: 'P&B',
      cor: 'Cor',
    } as Record<ArchiveCategory, string>,
  },
  en: {
    skipLink: 'Skip to content',
    nav: {
      projetos: 'Advertising',
      arquivo: 'Photography',
      sobre: 'About',
      contato: 'Contact',
    },
    header: {
      navAria: 'Main navigation',
      statusAria: 'Location and availability',
      availability: 'INTERNSHIP & PROJECTS',
      searchLabel: 'Search portfolio (Ctrl+K)',
      soundOn: 'Disable tactile sound',
      soundOff: 'Enable tactile sound',
      langLabel: 'Switch language (Portuguese / English)',
      heroExpandPrefix: 'Enlarge featured photograph',
    },
    hero: {
      tagline: 'ADVERTISING // CREATIVE DIRECTION, BRANDING & PHOTOGRAPHY',
      portfolioYear: 'PORTFOLIO 2026',
      summary:
        'Advertising campaigns, academic projects, art direction, branding, and personal photography with an editorial voice.',
      primaryCta: 'Advertising Projects',
      secondaryCta: 'Photo Archive',
      frameCode: 'COVER · 2026',
      frameMeta: 'OMNI FESTIVAL · B&W',
      photoTitle: 'Stage & Monolith',
      photoCategory: 'Shows & Stage · B&W',
      photoCamera: 'Authorial Archive',
      photoLens: 'Stage · Live',
      photoExposure: 'B&W · High Contrast',
      photoContext:
        'Symmetrical front framing at Omni Festival in black and white highlighting the overhead neon emblem, radial light beams on the vertical LED screen, and the artist facing the crowd.',
    },
    projects: {
      eyebrow: '01 / ADVERTISING',
      titleBeforeAmp: 'Campaigns, Branding ',
      titleAfterAmp: ' Cases',
      viewSpatial: 'Spatial 3D',
      viewGrid: 'Editorial Grid',
      caseSingular: 'CASE',
      casePlural: 'CASES',
      openCase: 'Open case',
      openCaseTitle: 'Open Case',
      openCaseAria: 'Open case study',
      academicBadge: 'ACADEMIC',
      videoBadge: 'VIDEO',
      videoLabel: 'Video',
      slidesLabel: 'slides',
      slidesAndVideo: (n: number) => `${n} slides · Video`,
      viewSlides: (n: number) => `View ${n} slides`,
      watchVideo: (dur: string) => `Watch video (${dur})`,
      filterAria: 'Filter advertising projects',
      viewModeAria: 'Project view mode',
      gridAria: 'Advertising case studies',
      deckAria:
        '3D Advertising case gallery. Use left/right arrow keys or drag to browse, press Enter to open the case.',
      deckCue: 'DRAG SIDEWAYS OR CLICK A CASE',
      deckSelectAria: 'Select case study',
      deckGoTo: 'Go to',
      deckPrev: 'Previous project',
      deckNext: 'Next project',
      empty: 'No cases found in this category.',
    },
    archive: {
      eyebrow: '02 / PHOTO ARCHIVE',
      title: 'Photographic Eye',
      viewSpatial: 'Spatial 3D',
      viewGrid: 'Masonry Sheet',
      photoSingular: 'PHOTO',
      photoPlural: 'PHOTOS',
      expandLabel: 'Expand',
      expandAriaPrefix: 'Enlarge photo',
      filterAria: 'Filter photographs by category',
      viewModeAria: 'Gallery view mode',
      gridAria: 'Photography gallery',
      deckAria:
        '3D spatial photo gallery. Use left/right arrow keys or drag to browse, press Enter to enlarge.',
      deckCue: 'DRAG SIDEWAYS OR CLICK A PHOTO',
      deckSelectAria: 'Select photograph',
      deckGoTo: 'Go to',
      deckPrev: 'Previous photo',
      deckNext: 'Next photo',
    },
    caseModal: {
      viewFormatAria: 'View mode',
      tabSlides: (n: number) => `Slides (${n})`,
      tabVideo: 'Video',
      tabCase: 'Case',
      fullscreen: 'Fullscreen',
      shrink: 'Shrink',
      expand: 'Expand',
      fullscreenSlidesAria: 'Open presentation in fullscreen (F)',
      fullscreenVideoAria: 'Open video in fullscreen',
      shrinkAria: 'Shrink case window',
      expandAria: 'Expand case window',
      closeAria: 'Close case study',
      loadingVideo: 'LOADING 1080P VIDEO...',
      videoError: 'FAILED TO LOAD CASE VIDEO.',
      retry: 'Try again',
      openSlideFsAria: (n: number) => `Open slide ${n} in fullscreen`,
      thumbsAria: 'Slide thumbnails',
      goToSlideAria: (n: number, title: string) => `Go to slide ${n}: ${title}`,
      goToSlideShortAria: (n: number) => `Go to slide ${n}`,
      pitchSlide1: 'SLIDE 01 / 04 — KEY VISUAL & BIG IDEA',
      pitchSlide2: 'SLIDE 02 / 04 — BRIEF & INSIGHT',
      pitchSlide3: 'SLIDE 03 / 04 — KEY LINES, MEDIA & DELIVERABLES',
      pitchSlide4: 'SLIDE 04 / 04 — VISUAL ROLLOUT',
      briefingLabel: 'BRIEF',
      insightLabel: 'INSIGHT',
      arrowsHint: 'USE ← → ARROWS OR BUTTONS',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
      disciplineLabel: 'COURSE',
      teamProfessorLabel: 'TEAM & ADVISOR',
      individual: 'Solo',
      professorPrefix: 'Prof.',
      stepBriefing: '01 / BRIEF',
      stepInsight: '02 / INSIGHT',
      stepBigIdea: '03 / BIG IDEA & CONCEPT',
      keyLinesLabel: 'Key Lines & Taglines',
      processLabel: 'Development & Process',
      deliverablesLabel: 'Deliverables & Scope',
      channelsLabel: 'Channels & Media',
      galleryLabel: 'Assets & Project Gallery',
      downloadMp4: (dur: string) => `Download MP4 (${dur})`,
      openLinkFallback: 'Open link',
      theaterAriaPrefix: 'Fullscreen presentation',
      exitMonitorFsAria: 'Exit monitor fullscreen',
      enterMonitorFsAria: 'Enter monitor fullscreen (F)',
      windowMode: 'Window',
      monitorFs: 'Fullscreen',
      exitTheaterAria: 'Exit presentation mode (ESC)',
      exit: 'Exit',
      swipeHint: 'SWIPE OR USE ARROWS',
      quickNavAria: 'Quick slide navigation',
    },
    lightbox: {
      dialogAriaPrefix: 'Enlarged view',
      backdropCloseAria: 'Close preview by clicking backdrop',
      of: 'of',
      closeAria: 'Close preview (ESC)',
      prevPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
    },
    about: {
      eyebrow: '03 / ABOUT',
      title: 'Photographic eye, brand thinking.',
      profileLabel: 'PROFILE',
      bioLead:
        'Advertising student (2nd semester — UNISUAM) in Rio de Janeiro uniting campaign thinking, semiotics, art direction, branding, and authorial photography.',
      bioParagraphs: [
        'Across university briefs and independent projects, I work from initial research to final execution: insight discovery, semiotic mapping, creative concept, art direction, visual identity, and web interfaces.',
        'In parallel, I keep my photo archive as an ongoing studio for framing, light, and urban culture—capturing architecture, live concerts, and portraits that directly feed my art direction.',
      ],
      focusLabel: 'CREATIVE FOCUS',
      creativeFocus: [
        { label: 'Campaigns & Strategy', detail: 'Briefing, insight, semiotics, OOH & brand activation' },
        { label: 'Art Direction', detail: 'Visual systems, key visuals, palettes & editorial layout' },
        { label: 'Branding & Pitch', detail: 'Visual identity, archetypes, moodboards & commercial decks' },
        { label: 'Social Media & Content', detail: 'Feed direction, visual series, rollouts & mobile formats' },
        { label: 'Photography & Web', detail: 'Urban shoots, live shows & interactive landing pages' },
      ],
      toolsLabel: 'TOOLS',
      tools: [
        { name: 'Figma', role: 'Key visuals, UI/UX & decks' },
        { name: 'Canva', role: 'Presentations & rapid prototypes' },
        { name: 'Photoshop', role: 'Art direction, OOH & mockups' },
        { name: 'Lightroom', role: 'Curation & color grading' },
        { name: 'Premiere / CapCut', role: 'Reels, cuts & campaign pacing' },
      ],
      baseLabel: 'BASE & STATUS',
      baseDesc:
        'Available for agency internships, art direction, branding projects, and editorial photography in Rio de Janeiro or remote.',
      startConversation: 'Start a conversation',
    },
    pipeline: {
      eyebrow: 'CREATIVE PROCESS',
      title: 'From brief to shipped system',
      hint: 'SELECT A STAGE',
      stepPrefix: 'STAGE',
      stages: [
        {
          id: 'briefing',
          step: '01',
          title: 'Briefing & Semiotics',
          subtitle: 'Problem, audience & cultural codes',
          tools: ['Cultural Research', 'Semiotic Analysis'],
          output: 'Mapping each audience’s visual and cultural codes before sketching a single piece.',
        },
        {
          id: 'concept',
          step: '02',
          title: 'Insight & Concept',
          subtitle: 'Big idea, persona & positioning',
          tools: ['Brand Persona', 'Archetypes'],
          output: 'Defining the creative tension, brand archetypes, and strategic pillars of the campaign.',
        },
        {
          id: 'direction',
          step: '03',
          title: 'Art Direction',
          subtitle: 'Visual system, key visuals & layout',
          tools: ['Figma', 'Photoshop', 'Canva'],
          output: 'Color palette, typography, editorial moodboard, visual identity, and cohesive OOH/social assets.',
        },
        {
          id: 'delivery',
          step: '04',
          title: 'Delivery & Photography',
          subtitle: 'Pitch deck, motion, photo & web',
          tools: ['Lightroom', 'Premiere / CapCut', 'Web'],
          output: 'Executive pitch decks, 1080p case videos, photographic curation, and live websites.',
        },
      ],
    },
    contact: {
      eyebrow: '04 / CONTACT',
      title: 'Let’s create something together?',
      directEmail: 'DIRECT EMAIL',
      copyEmail: 'Copy email',
      copied: 'Copied!',
      whatsappBtn: 'Message on WhatsApp',
      whatsappTopicsLabel: 'Select WhatsApp message topic',
      whatsappTopics: [
        {
          id: 'estagio',
          label: 'Internship',
          message:
            'Hi Danilo! I saw your portfolio and would love to talk about an internship opportunity.',
        },
        {
          id: 'branding',
          label: 'Branding',
          message:
            'Hi Danilo! I saw your advertising and branding work and would love to discuss a campaign or visual identity.',
        },
        {
          id: 'fotografia',
          label: 'Photography',
          message:
            'Hi Danilo! I saw your photo archive and would love to talk about a photography shoot or project.',
        },
      ],
      clockAriaPrefix: 'Local time in',
      rights: 'ALL RIGHTS RESERVED',
      top: 'TOP',
    },
    cmdk: {
      dialogAria: 'Search portfolio',
      closeBackdropAria: 'Close search',
      closeEscAria: 'Close search (ESC)',
      resultsAria: 'Search results',
      placeholder: 'Search case, photo or email...',
      sectionGroup: 'Section',
      secProjects: 'Advertising',
      secArchive: 'Photo Archive',
      secAbout: 'About & Process',
      secContact: 'Contact',
      copyEmailLabel: 'Copy contact email',
      soundDisable: 'Disable tactile sound',
      soundEnable: 'Enable tactile sound',
      heroPhotoLabel: 'Enlarge featured cover photo',
      heroHint: 'COVER',
      actionGroup: 'Action',
      photoGroup: 'Photo',
      academicGroup: 'Academic',
      caseGroup: 'Case',
      noResults: 'No results for',
      clearSearch: 'Clear search',
      footerHint: 'TYPE TO SEARCH CASES, PHOTOS & ACTIONS',
      escClose: 'ESC CLOSE',
    },
    toast: {
      emailCopied: 'Email copied to clipboard.',
      emailManualPrefix: 'Copy manually',
      emailFallbackPrefix: 'Email',
    },
    projectCategories: {
      todos: 'All',
      academico: 'Academic',
      campanhas: 'Campaigns',
      branding: 'Branding',
      digital: 'Web & UI',
    } as Record<ProjectCategory, string>,
    archiveCategories: {
      todos: 'All',
      urbano: 'Urban & Landscape',
      shows: 'Shows & Stage',
      retratos: 'Portraits',
      pb: 'B&W',
      cor: 'Color',
    } as Record<ArchiveCategory, string>,
  },
} as const;

const EN_PHOTO_OVERRIDES: Record<
  string,
  Partial<Pick<ArchivePhoto, 'code' | 'title' | 'categoryLabel' | 'camera' | 'lens' | 'exposure' | 'context'>>
> = {
  'hero-archive-001': {
    code: 'COVER · 2026',
    title: 'Stage & Monolith',
    categoryLabel: 'Shows & Stage · B&W',
    camera: 'Authorial Archive',
    lens: 'Stage · Live',
    exposure: 'B&W · High Contrast',
    context:
      'Symmetrical front framing at Omni Festival in black and white highlighting the overhead neon emblem, radial light beams on the vertical LED screen, and the artist facing the crowd.',
  },
  'frame-08': {
    title: 'Via Music Hall Facade',
    categoryLabel: 'Urban & Shows · B&W',
    camera: 'Authorial Archive',
    lens: 'Architecture · Night',
    exposure: 'B&W · High Contrast',
    context:
      'Symmetrical front framing of the Via Music Hall facade at night in black and white, highlighting the lit marquee, geometric neon lines, and crowd movement.',
  },
  'frame-01': {
    title: 'Stage Beams',
    categoryLabel: 'Shows & Stage · B&W',
    camera: 'Authorial Archive',
    lens: 'Stage · Live',
    exposure: 'B&W · High Contrast',
    context:
      'Live concert frame from the crowd with diagonal spotlight beams, flame LED backdrop, and foreground silhouettes.',
  },
  'frame-02': {
    title: 'Scenography & Haze',
    categoryLabel: 'Shows & Stage · B&W',
    camera: 'Authorial Archive',
    lens: 'Stage · Live',
    exposure: 'B&W · High Contrast',
    context:
      'Wide framing of suspended stage scenography and projected sky, balancing hard spotlight contrast with atmospheric haze.',
  },
  'frame-03': {
    title: 'Horizon & Sand',
    categoryLabel: 'Urban & Landscape · B&W',
    camera: 'Authorial Archive',
    lens: 'Landscape · Coast',
    exposure: 'B&W · High Contrast',
    context:
      'Minimalist coastal frame balancing dramatic cloud formations, open horizon line, and organic textures in the sand.',
  },
  'frame-04': {
    title: 'Dome & Court',
    categoryLabel: 'Urban & Landscape · B&W',
    camera: 'Authorial Archive',
    lens: 'Architecture · Arena',
    exposure: 'B&W · High Contrast',
    context:
      'Architectural study highlighting the rhythmic geometry of the roof trusses framing the open court below.',
  },
  'frame-05': {
    title: 'Portrait Under Spotlights',
    categoryLabel: 'Shows & Stage · B&W',
    camera: 'Authorial Archive',
    lens: 'Portrait · Stage',
    exposure: 'B&W · High Contrast',
    context:
      'Tight black-and-white stage portrait with four spotlights carving out expression, metallic texture and a vertical raised-arm gesture.',
  },
  'frame-06': {
    title: 'Backlight & Presence',
    categoryLabel: 'Shows & Stage · B&W',
    camera: 'Authorial Archive',
    lens: 'Backlight · Stage',
    exposure: 'B&W · Silhouette',
    context:
      'Crisp human silhouette carved against intense rear stage lighting during a live performance.',
  },
  'frame-07': {
    title: 'Smoke & Climax',
    categoryLabel: 'Shows & Stage · B&W',
    camera: 'Authorial Archive',
    lens: 'Stage · Live',
    exposure: 'B&W · High Contrast',
    context:
      'Peak-energy concert moment captured through rising stage smoke and piercing overhead beams.',
  },
};

export function localizePhoto(photo: ArchivePhoto, lang: Language): ArchivePhoto {
  if (lang === 'pt') return photo;
  const ov = EN_PHOTO_OVERRIDES[photo.id];
  if (!ov) return photo;
  return { ...photo, ...ov };
}

interface EnProjectTranslation {
  title: string;
  shortTitle: string;
  categoryLabel: string;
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
  externalLabel?: string;
  academicInfo?: {
    discipline: string;
    assessment?: string;
    professor?: string;
    team?: string;
  };
  coverAlt: string;
  galleryCaptions: readonly { caption: string; alt: string }[];
  slideTitles?: readonly string[];
  videoTitle?: string;
  videoSubtitle?: string;
}

const EN_PROJECT_TRANSLATIONS: Record<string, EnProjectTranslation> = {
  'academico-campanha-havaianas': {
    title: 'Havaianas Campaign: Semiotic Adaptation for Two Audiences',
    shortTitle: 'Havaianas Campaign — Pet Lovers & Gen Z',
    categoryLabel: 'Academic Campaign',
    client: 'Havaianas (Academic Study)',
    role: 'Semiotic Planning & Art Direction',
    contextLabel: 'Communication, Language & Semiotics',
    tags: ['Academic', 'Campaign', 'Semiotics', 'Art Direction'],
    summary:
      'Full verbal and visual adaptation of Havaianas sandals for two distinct cultural repertoires: Pet Lovers (warmth & anthropomorphism) and Gen Z at the Beach (energy & digital culture).',
    briefing:
      'Showcase the versatility of Havaianas sandals across any routine, setting, or lifestyle—adapting one iconic brand to two distinct audiences without losing its core identity.',
    insight:
      'While pet owners connect through affection, visual humor, and family warmth, Gen Z (18–25) responds to fast pacing, native digital slang, and vibrant summer energy on social media.',
    bigIdea:
      'One brand, two cultural codes: mastering Intentionality, Acceptability, and Situationality allows shifting color palette, typography, and visual language while preserving the Havaianas signature.',
    headlines: [
      'Even four-legged friends have their favorite pair!',
      'When you’re a Pet Lover... your baby wears Havaianas too!',
      'Where there’s a beach, there’s Havaianas. Best vibe possible!',
      'the girls just wanna hit the beach in havaianas',
    ],
    mediaChannels: ['Posters & Key Visuals', 'Instagram Feed & Stories', 'Reels & TikTok'],
    paragraphs: [
      'Developed for the Communication, Language & Semiotics course (Formative Assessment 4, Prof. Luciana Roxo) alongside teammates Eduarda and Manuela, this study explores how an iconic brand adapts its verbal and visual signs to each audience’s cultural repertoire.',
      'For Pet Lovers, we used anthropomorphism, affectionate phrasing, a warm welcoming palette (#540C10, #D32F2F, #B3D4FF, #FFF3E0), and playful typography (Spicy Noodle + Yu Gothic UI) to bring the product into everyday moments between owners and their pets.',
      'For Gen Z at the Beach, we shifted the tempo completely: a saturated sun-drenched palette (#E6004F, #F01D2C, #F2C230), social-native expressions, and beach friendship scenes crafted for rapid consumption across Reels, TikTok, and Instagram.',
    ],
    deliverables: [
      'Semiotic Analysis (Intentionality, Acceptability & Situationality)',
      'Two Art Directions (Color Palettes & Typography Systems)',
      'Pet Lover & Gen Z Campaign Assets',
      'Full Pitch Presentation (12 Slides)',
    ],
    academicInfo: {
      discipline: 'Communication, Language & Semiotics',
      assessment: 'Formative Assessment 4',
      professor: 'Luciana Roxo',
      team: 'Eduarda, Manuela & Danilo Faria',
    },
    coverAlt:
      'Havaianas Pet Lover campaign key visual featuring poster and Instagram mockup',
    galleryCaptions: [
      {
        caption: 'SLIDE 04 / PET LOVER ASSETS (POSTER & SOCIAL)',
        alt: 'Havaianas Pet Lover campaign pieces for poster and Instagram',
      },
      {
        caption: 'SLIDE 09 / GEN Z AT THE BEACH ASSETS',
        alt: 'Havaianas Gen Z at the Beach campaign pieces for poster and social media',
      },
      {
        caption: 'SLIDE 07 / SEMIOTIC STUDY ON ANTHROPOMORPHISM',
        alt: 'Semiotic study slide exploring anthropomorphism in advertising',
      },
    ],
    slideTitles: [
      'Cover — Havaianas Campaign (Communication, Language & Semiotics)',
      'Overview — Campaign Brief',
      'Segment 1 — Pet Lovers (Profile, Goal & Repertoire)',
      'Pet Lover Assets — Poster & Social Feed',
      'Pet Lover — Communication Elements (Intentionality, Acceptability & Situationality)',
      'Pet Lover Art Direction — Color Palette & Typography',
      'Semiotic Device — Anthropomorphism',
      'Segment 2 — Gen Z at the Beach',
      'Gen Z Assets — Beach & Social Media',
      'Gen Z Art Direction — Color Palette & Typography',
      'Gen Z at the Beach — Communication Elements',
      'Conclusion — Semiotic Adaptation Without Losing Brand Identity',
    ],
    videoTitle: 'Case Video: Havaianas Campaign (Pet Lovers & Gen Z)',
    videoSubtitle: 'COMMUNICATION, LANGUAGE & SEMIOTICS · EDUARDA, MANUELA & DANILO FARIA · 1080P',
  },
  'branding-swaboy-pitch': {
    title: 'SWABOY: Visual Identity, Brand Persona & Pitch',
    shortTitle: 'SWABOY — Streetwear Branding & Pitch',
    categoryLabel: 'Branding & Pitch',
    client: 'SWABOY (From Post to Pitch Workshop)',
    role: 'Brand Strategy, Visual Identity, Art Direction & Pitch',
    contextLabel: 'Brand Creation & Urban Fashion',
    tags: ['Branding', 'Pitch', 'Streetwear', 'Visual Identity'],
    summary:
      'End-to-end creation of the authorial streetwear brand SWABOY: verbal territory, brand persona, archetypes (Creator, Outlaw & Alternative), moodboard, monochrome palette, typography, and real mockups.',
    briefing:
      'Build an urban fashion brand from scratch with unmistakable personality and authentic voice, breaking away from generic streetwear clichés.',
    insight:
      'Alternative streetwear audiences reject generic labels and gravitate toward original cultural codes (“og”, “100% sauce”) paired with a sharp, monochrome, unmistakable visual identity.',
    bigIdea:
      '“100% Sauce — Exclusive Streetwear.” A rebellious, authentic identity built on the human imperfection of Agrandir paired with the handcrafted signature of Bryndan Write.',
    headlines: [
      'OG · For swag people · Authentic.',
      '100% MOLHO | exclusive streetwear.',
      'Not for everyone. Never generic.',
    ],
    mediaChannels: ['Identity & SB Monogram', 'Stationery & Textile Applications', 'Instagram (@swaboy) & Pitch Deck'],
    paragraphs: [
      'Created in Workshop 2 of the From Post to Pitch program (Brand Creation, Sensory & Visual Marketing), the project began by defining SWABOY’s verbal territory: what the brand stands for (“og”, “for swag people”, “authentic”) and what it refuses to be (“for everyone”, “generic”, “soulless”).',
      'We mapped the Brand Persona (informal tone mixing urban slang and international street culture), three core archetypes (Creator, Outlaw & Alternative), a high-contrast photographic moodboard, and a five-tone monochrome palette from pure black to crisp white.',
      'The wordmark pairs Agrandir (celebrating slightly off-kilter letterforms full of attitude) with Bryndan Write for a handcrafted edge—extended into the SB monogram, business cards, woven fabric labels, and Instagram presence.',
    ],
    deliverables: [
      'Verbal Territory, Brand Persona & Archetypes',
      'Moodboard, Monochrome Palette & Type System',
      'SWABOY Wordmark & SB Monogram',
      'Stationery, Textile & Instagram Mockups (10 Slides)',
    ],
    academicInfo: {
      discipline: 'Workshop 2 — From Post to Pitch (Brand & Visual Creation)',
      assessment: 'Workshop Product Catalog',
      team: 'Danilo Faria',
    },
    coverAlt:
      'SWABOY Brand Book cover featuring minimalist business card mockups with the SB monogram',
    galleryCaptions: [
      {
        caption: 'FIG 01 / SWABOY WORDMARK, SB MONOGRAM & CONCEPT',
        alt: 'SWABOY logo, SB monogram, and typography rationale (Agrandir + Bryndan Write)',
      },
      {
        caption: 'FIG 02 / EDITORIAL MOODBOARD & STAGE CULTURE',
        alt: 'Monochrome urban fashion, concert stage, and streetwear moodboard for SWABOY',
      },
      {
        caption: 'FIG 03 / DIGITAL ROLLOUT (@SWABOY)',
        alt: 'Instagram profile layout for @swaboy featuring the 100% MOLHO bio',
      },
    ],
    slideTitles: [
      '01 / Cover — SWABOY Brand Book & Pitch',
      '02 / Verbal Territory — What the Brand IS vs. IS NOT',
      '03 / Brand Persona — Profile, Tone of Voice & Atmosphere',
      '04 / Brand Archetypes — Creator, Outlaw & Alternative',
      '05 / Editorial Moodboard — Stage Culture, Streetwear & High Contrast',
      '06 / Visual System — Monochrome Palette & Typography',
      '07 / Logo & Concept — SWABOY / SB (Agrandir + Bryndan Write)',
      '08 / Tactile Application — Stationery & Business Card',
      '09 / Textile Application — Print & Woven Fabric Label',
      '10 / Digital Presence — Instagram @swaboy (“100% MOLHO”)',
    ],
    videoTitle: 'Case Video: SWABOY (Brand Book & Pitch)',
    videoSubtitle: 'WORKSHOP 2 · FROM POST TO PITCH · B&W VISUAL IDENTITY · 1080P',
  },
  'digital-adriana-fonoaudiologa': {
    title: 'Adriana Faria Coutinho: Clinical Website & Digital Experience',
    shortTitle: 'Adriana Faria — Web Design & UI/UX',
    categoryLabel: 'Web Design & UI/UX',
    client: 'Adriana Faria Coutinho (CRFa 1-12016)',
    role: 'Web Design, UI/UX, Creative Direction & Front-End',
    contextLabel: 'Live Digital Product',
    tags: ['Web Design', 'UI/UX', 'Liquid Glass', 'Cloudflare Pages'],
    summary:
      'Live website crafted for speech-language pathologist, psychomotricist, and special education specialist Adriana Faria Coutinho, combining warm editorial visuals, an interactive triage quiz, a playful activity guide, and direct WhatsApp booking.',
    briefing:
      'Translate 17+ years of clinical experience in Speech-Language Pathology, Psychomotricity, and Special Education in Rio de Janeiro into a warm, trustworthy digital presence where parents and families can effortlessly book an assessment.',
    insight:
      'Many families feel uncertain about which specialty to seek first. A short 3-question quiz and a practical at-home play guide build trust and clarity before the very first message.',
    bigIdea:
      '“Communication, movement, and compassionate listening.” A calming mineral aesthetic with tactile Liquid Glass controls, gentle native audio, and frictionless conversion straight to WhatsApp.',
    headlines: [
      'Communication, movement, and compassionate listening.',
      '17+ years transforming speech, movement, and autonomy.',
      'Which care path fits best? Answer 3 quick questions and bring everything ready to WhatsApp.',
    ],
    mediaChannels: [
      'Responsive Landing Page (Cloudflare Pages)',
      'Interactive Quiz & Printable PDF Guide',
      'WhatsApp Conversion & Local SEO',
    ],
    paragraphs: [
      'Designed and launched for my aunt, speech-language pathologist Adriana Faria Coutinho (CRFa 1-12016), the site draws its warm palette directly from her real Instagram highlights: soft mineral paper (#FAFBF9), pastel aqua (#C0E6E7), butter yellow (#F8F0BF), and deep clinical teal (#164A4D).',
      'The interface pairs expressive typography (Bricolage Grotesque + DM Sans) with tactile Liquid Glass components, soft Web Audio micro-interactions, a guided Canvas breathing exercise, and an interactive Bento layout featuring a 3-question triage quiz and printable play checklist.',
      'On the engineering and SEO side, the site is deployed on Cloudflare Pages with optimized WebP imagery, complete MedicalBusiness Schema.org markup, verified 5.0-star Google reviews, and smart WhatsApp booking that pre-fills the family’s context automatically.',
    ],
    deliverables: [
      'Design System, Palette & Editorial Art Direction',
      'Triage Quiz + Interactive Play Guide & Breathing Modal',
      'React 19 + Liquid Glass + Web Audio Implementation',
      'Local SEO (Schema.org), OG Card & Cloudflare Pages Deploy',
    ],
    externalLabel: 'Visit live website',
    coverAlt:
      'Live homepage of Adriana Faria Coutinho (Speech-Language Pathology, Psychomotricity & Special Education)',
    galleryCaptions: [
      {
        caption: 'FIG 01 / EDITORIAL HERO & VALUE PROPOSITION',
        alt: 'Editorial hero of Adriana Faria Coutinho’s website with custom illustration and 17+ years highlight',
      },
      {
        caption: 'FIG 02 / INTERACTIVE TRIAGE QUIZ & CARE AREAS BENTO',
        alt: 'Interactive Bento section with 3-question quiz, three integrated specialties, and printable play guide',
      },
      {
        caption: 'FIG 03 / CLINICAL STORY, PROCESS & REAL TESTIMONIALS',
        alt: 'Clinical story section featuring Adriana Faria Coutinho’s portrait and process tabs',
      },
    ],
  },
};

export function localizeProject(project: ProjectCase, lang: Language): ProjectCase {
  if (lang === 'pt') return project;
  const tr = EN_PROJECT_TRANSLATIONS[project.id];
  if (!tr) return project;

  return {
    ...project,
    title: tr.title,
    shortTitle: tr.shortTitle,
    categoryLabel: tr.categoryLabel,
    client: tr.client,
    role: tr.role,
    contextLabel: tr.contextLabel,
    tags: tr.tags,
    summary: tr.summary,
    briefing: tr.briefing,
    insight: tr.insight,
    bigIdea: tr.bigIdea,
    headlines: tr.headlines ?? project.headlines,
    mediaChannels: tr.mediaChannels,
    paragraphs: tr.paragraphs,
    deliverables: tr.deliverables,
    externalLabel: tr.externalLabel ?? project.externalLabel,
    academicInfo: tr.academicInfo ?? project.academicInfo,
    cover: {
      ...project.cover,
      alt: tr.coverAlt,
    },
    gallery: project.gallery.map((item, idx) => ({
      ...item,
      caption: tr.galleryCaptions[idx]?.caption ?? item.caption,
      alt: tr.galleryCaptions[idx]?.alt ?? item.alt,
    })),
    slides: project.slides
      ? project.slides.map((sl, idx) => ({
          ...sl,
          title: tr.slideTitles?.[idx] ?? sl.title,
        }))
      : undefined,
    videoCase: project.videoCase
      ? {
          ...project.videoCase,
          title: tr.videoTitle ?? project.videoCase.title,
          subtitle: tr.videoSubtitle ?? project.videoCase.subtitle,
        }
      : undefined,
  };
}
