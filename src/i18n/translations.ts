export type AppLang = 'es' | 'en' | 'pt' | 'fr';

export const LANGUAGE_OPTIONS: Array<{ code: AppLang; label: string; shortLabel: string }> = [
  { code: 'es', label: 'Español', shortLabel: 'ES' },
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'pt', label: 'Português', shortLabel: 'PT' },
  { code: 'fr', label: 'Français', shortLabel: 'FR' },
];

export interface AuraColorDictItem {
  color: string;
  hex: string;
  chakra: string;
  meaning: string;
}

export interface TranslationPack {
  appName: string;
  pageTitle: string;
  speechLocale: string;
  welcomeSpeechText: string;
  nav: {
    scanner: string;
    history: string;
    guide: string;
    compatibility: string;
    compatibilityShort: string;
    scanCta: string;
    listenWelcomeTitle: string;
    toggleThemeTitle: string;
    languageLabel: string;
    mobileNavLabel: string;
  };
  hero: {
    eyebrow: string;
    titleBefore: string;
    titleEmphasis: string;
    subtitle: string;
  };
  scanner: {
    step1Title: string;
    person: string;
    animal: string;
    relic: string;
    nameLabel: string;
    namePlaceholder: string;
    step2Title: string;
    presetsTab: string;
    uploadTab: string;
    cameraTab: string;
    takePhoto: string;
    cancel: string;
    uploadPrompt: string;
    uploadHint: string;
    previewAlt: string;
    preset1Name: string;
    preset1Desc: string;
    preset2Name: string;
    preset2Desc: string;
    preset3Name: string;
    preset3Desc: string;
    creatorModeBadge: string;
    fullAccessBadge: string;
    freeRemainingSingular: string;
    freeRemainingPlural: string;
    freeCompletedBadge: string;
    unlockCtaInline: string;
    analyzingBtn: string;
    unlockToContinueBtn: string;
    detectNowBtn: string;
    decodingText: string;
    resetBtn: string;
    intentionLabel: string;
    intentions: {
      calm: string;
      love: string;
      clarity: string;
      protection: string;
    };
  };
  results: {
    readingPrefix: string;
    typeRelic: string;
    typePerson: string;
    typeAnimal: string;
    stopVoice: string;
    listenInterpretation: string;
    listenFrequency: string;
    pauseFrequency: string;
    sharePostcard: string;
    generatingPostcard: string;
    exportPdf: string;
    generatingAudio: string;
    exportAudio: string;
    newScan: string;
    vibration: string;
    energyCenter: string;
    primaryColor: string;
    secondaryColor: string;
    viewOriginal: string;
    viewWithAura: string;
    summaryTitle: string;
    auraShape: string;
    element: string;
    intentionBadgePrefix: string;
    interpretationTitle: string;
    layersTitle: string;
    layersShow: string;
    layersHide: string;
    recommendationsTitle: string;
    speechIntroPrefix: string;
    speechPrimaryPrefix: string;
    speechSummaryPrefix: string;
    speechDeepPrefix: string;
  };
  history: {
    title: string;
    subtitle: string;
    confirmDelete: string;
    cancel: string;
    clear: string;
    emptyText: string;
    emptyCta: string;
    deleteItemTitle: string;
    vibrationLabel: string;
  };
  guide: {
    title: string;
    subtitle: string;
    dictionary: AuraColorDictItem[];
  };
  compatibility: {
    title: string;
    subtitle: string;
    modeColors: string;
    modeSaved: string;
    scan1Label: string;
    scan2Label: string;
    needMoreScansHint: string;
    color1Label: string;
    color2Label: string;
    aura1Badge: string;
    aura2Badge: string;
    teaserLabel: string;
    teaserSame: string;
    teaserDiff: string;
    resultTitle: string;
    sameColorDesc: string;
    diffColorDesc: string;
    affinitySame: string;
    affinityDiff: string;
    lockedTitle: string;
    lockedDesc: string;
    lockedBtn: string;
  };
  footer: {
    realVisits: string;
    creatorExclusionActive: string;
    creatorExclusionEnable: string;
    creatorPanelActive: string;
    creatorAccess: string;
    cafecitoQuote: string;
    cafecitoUnlockNote: string;
    cafecitoButton: string;
    alreadyInvited: string;
    tagline: string;
  };
  unlockModal: {
    title: string;
    subtitle: string;
    benefit1: string;
    benefit2: string;
    benefit3: string;
    benefit4: string;
    step1Title: string;
    mpSubtitle: string;
    paypalSubtitle: string;
    step2Title: string;
    tabReceipt: string;
    tabCode: string;
    paidMp: string;
    paidPaypal: string;
    refLabel: string;
    refPlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    activatingBtn: string;
    confirmUnlockBtn: string;
    codeLabel: string;
    codePlaceholder: string;
    validatingBtn: string;
    activateCodeBtn: string;
  };
  cafecitoModal: {
    title: string;
    subtitle: string;
    body: string;
    mpLabel: string;
    paypalLabel: string;
    alreadyInvitedLink: string;
  };
  creatorModal: {
    title: string;
    subtitleActive: string;
    subtitleLogin: string;
    pinLabel: string;
    verifyingBtn: string;
    loginBtn: string;
    unlockedUsers: string;
    activeClaims: string;
    codesTitle: string;
    oneUseBtn: string;
    multiUseBtn: string;
    multiUseLabel: string;
    usedLabel: string;
    availableLabel: string;
    noCodes: string;
    claimsTitle: string;
    noEmail: string;
    statusActive: string;
    statusRevoked: string;
    revokeBtn: string;
    noClaims: string;
    logoutBtn: string;
    visitsTab: string;
    consultationsTab: string;
    codesTab: string;
    countriesTitle: string;
    consultationsTitle: string;
    noConsultations: string;
    refreshStatsBtn: string;
    testHitBtn: string;
    calibrateBtn: string;
    excludeVisitsLabel: string;
    uniqueVisitorsLabel: string;
    activeCountriesLabel: string;
    totalConsultationsLabel: string;
    recentVisitsTitle: string;
  };
  toasts: {
    audioExported: string;
    audioExportError: string;
    cameraError: string;
    scanErrorPrefix: string;
    voiceUnavailable: string;
    historyCleared: string;
    creatorExcluded: string;
    creatorIncluded: string;
    creatorPinRequired: string;
    codeRequired: string;
    codeError: string;
    unlockedSuccess: string;
    refTooShort: string;
    claimError: string;
    claimSuccess: string;
    pinTooShort: string;
    creatorLoggedIn: string;
    codeGeneratedPrefix: string;
    codeGenerateError: string;
    claimRevoked: string;
    claimRevokeError: string;
    creatorLoggedOut: string;
    copiedPrefix: string;
    postcardSaved: string;
    postcardError: string;
    frequencyError: string;
    selectPhotoFirst: string;
  };
}

export const TRANSLATIONS: Record<AppLang, TranslationPack> = {
  es: {
    appName: 'Descubre tu Aura',
    pageTitle: 'Descubre tu Aura - Lectura e Interpretación de Auras',
    speechLocale: 'es-MX',
    welcomeSpeechText:
      'Bienvenido a Descubre tu Aura... Tómate un instante... y respira profundo. El aura es el campo luminoso y sutil que envuelve a cada persona, a cada animal y a cada reliquia cargada de memoria. En sus matices y frecuencias se reflejan tu estado emocional, tu claridad interior y el equilibrio de tus chakras. A través de tu cámara o tus fotografías, revelamos el significado profundo de tu luz... para ayudarte a comprender tu esencia... y armonizar tu energía.',
    nav: {
      scanner: 'Escáner',
      history: 'Historial',
      guide: 'Guía Cromática',
      compatibility: 'Compatibilidad',
      compatibilityShort: 'Afinidad',
      scanCta: 'Escanear Aura',
      listenWelcomeTitle: 'Escuchar presentación de voz',
      toggleThemeTitle: 'Cambiar tema claro u oscuro',
      languageLabel: 'Idioma',
      mobileNavLabel: 'Navegación móvil',
    },
    hero: {
      eyebrow: 'Lectura Energética · Chakras · Colorimetría Sutil',
      titleBefore: 'Descubre la luz ',
      titleEmphasis: 'que irradia tu esencia',
      subtitle:
        'Captura con tu cámara o sube una fotografía para revelar los matices áuricos de personas, animales y reliquias familiares con su interpretación profunda.',
    },
    scanner: {
      step1Title: '1. Elige a quién o qué deseas escanear',
      person: 'Persona',
      animal: 'Animal',
      relic: 'Reliquia o Recuerdo',
      nameLabel: 'Nombre o descripción (opcional)',
      namePlaceholder: 'Ej. María / Mi mascota / Recuerdo familiar',
      step2Title: '2. Captura o sube una imagen',
      presetsTab: 'Ejemplos',
      uploadTab: 'Galería',
      cameraTab: 'Cámara',
      takePhoto: 'Tomar Foto',
      cancel: 'Cancelar',
      uploadPrompt: 'Toca para elegir una foto de tu galería',
      uploadHint: 'PNG, JPG o WEBP hasta 20MB',
      previewAlt: 'Vista previa seleccionada',
      preset1Name: 'Sofía - Meditación',
      preset1Desc: 'Retrato sereno al atardecer',
      preset2Name: 'Carlita',
      preset2Desc: 'Gatita perceptiva y dulce',
      preset3Name: 'Reliquia Familiar',
      preset3Desc: 'Recuerdo con memoria afectiva',
      creatorModeBadge: 'Modo Creador · Acceso Ilimitado',
      fullAccessBadge: 'Acceso Completo Activo',
      freeRemainingSingular: '1 lectura gratuita restante',
      freeRemainingPlural: '{count} lecturas gratuitas restantes',
      freeCompletedBadge: 'Lecturas gratuitas completadas',
      unlockCtaInline: 'Desbloquear Acceso Completo',
      analyzingBtn: 'Analizando Frecuencia Áurica...',
      unlockToContinueBtn: 'Desbloquear para Continuar Escaneando',
      detectNowBtn: 'Detectar Aura Ahora',
      decodingText: 'Decodificando espectro cromático...',
      resetBtn: 'Reiniciar',
      intentionLabel: '¿Qué energía buscas hoy? (opcional)',
      intentions: {
        calm: 'Calma',
        love: 'Amor',
        clarity: 'Claridad',
        protection: 'Protección',
      },
    },
    results: {
      readingPrefix: 'Lectura Áurica',
      typeRelic: 'Reliquia o Recuerdo',
      typePerson: 'Persona',
      typeAnimal: 'Animal',
      stopVoice: 'Detener Voz',
      listenInterpretation: 'Escuchar Voz',
      listenFrequency: 'Frecuencia en Vivo',
      pauseFrequency: 'Pausar Frecuencia',
      sharePostcard: 'Compartir Postal',
      generatingPostcard: 'Creando postal...',
      exportPdf: 'Exportar PDF',
      generatingAudio: 'Generando...',
      exportAudio: 'Descargar Audio (.wav)',
      newScan: 'Nuevo Escaneo',
      vibration: 'Vibración',
      energyCenter: 'Centro Energético',
      primaryColor: 'Color Principal',
      secondaryColor: 'Color Secundario',
      viewOriginal: 'Ver original',
      viewWithAura: 'Ver con aura',
      summaryTitle: 'Resumen Energético',
      auraShape: 'Forma del Aura',
      element: 'Elemento',
      intentionBadgePrefix: 'Intención:',
      interpretationTitle: 'Interpretación del Color de Aura',
      layersTitle: 'Capas del Campo Áurico',
      layersShow: 'Ver 4 capas',
      layersHide: 'Ocultar capas',
      recommendationsTitle: 'Sugerencias para Armonizar la Energía',
      speechIntroPrefix: 'Lectura de aura para',
      speechPrimaryPrefix: 'Color principal:',
      speechSummaryPrefix: 'Resumen energético:',
      speechDeepPrefix: 'Interpretación profunda:',
    },
    history: {
      title: 'Historial de Lecturas',
      subtitle: 'Tus escaneos guardados localmente en este dispositivo.',
      confirmDelete: 'Confirmar borrado',
      cancel: 'Cancelar',
      clear: 'Limpiar',
      emptyText: 'Aún no tienes lecturas guardadas.',
      emptyCta: 'Escanear tu primera aura',
      deleteItemTitle: 'Eliminar lectura',
      vibrationLabel: 'Vibración',
    },
    guide: {
      title: 'Enciclopedia de Colores y Chakras',
      subtitle: 'Significado emocional, mental y espiritual de cada tonalidad en el campo áurico.',
      dictionary: [
        {
          color: 'Violeta / Índigo',
          hex: '#7c3aed',
          chakra: 'Tercer Ojo (Ajna) / Corona (Sahasrara)',
          meaning: 'Alta espiritualidad, intuición desarrollada, conexión profunda, empatía y sabiduría interior.',
        },
        {
          color: 'Azul Profundo',
          hex: '#2563eb',
          chakra: 'Garganta (Vishuddha)',
          meaning: 'Paz interior, claridad mental, comunicación sincera, serenidad y honestidad.',
        },
        {
          color: 'Verde Esmeralda',
          hex: '#059669',
          chakra: 'Corazón (Anahata)',
          meaning: 'Sanación, compasión, amor incondicional, equilibrio emocional y vínculo con la naturaleza.',
        },
        {
          color: 'Dorado / Amarillo Solar',
          hex: '#d97706',
          chakra: 'Plexo Solar (Manipura)',
          meaning: 'Poder personal, alegría vital, intelecto brillante, optimismo y liderazgo sereno.',
        },
        {
          color: 'Rosa Cuarzo',
          hex: '#db2777',
          chakra: 'Corazón / Afectividad',
          meaning: 'Sensibilidad artística, ternura, afecto puro, armonía vincular y receptividad amorosa.',
        },
        {
          color: 'Naranja Radiante',
          hex: '#ea580c',
          chakra: 'Sacro (Svadhisthana)',
          meaning: 'Creatividad desbordante, entusiasmo, vitalidad social, aventura y pasión por la vida.',
        },
        {
          color: 'Rojo Intenso',
          hex: '#dc2626',
          chakra: 'Raíz (Muladhara)',
          meaning: 'Fuerza vital terrenal, coraje, determinación, impulso y gran resistencia física.',
        },
        {
          color: 'Blanco / Cristalino',
          hex: '#e2e8f0',
          chakra: 'Síntesis de Centros Superiores',
          meaning: 'Pureza espiritual, protección, claridad absoluta, paz trascendente y alineación.',
        },
      ],
    },
    compatibility: {
      title: 'Compatibilidad y Resonancia',
      subtitle: 'Compara dos lecturas reales o dos colores áuricos para descubrir su afinidad.',
      modeColors: 'Por Colores',
      modeSaved: 'Mis Lecturas',
      scan1Label: 'Primera Lectura',
      scan2Label: 'Segunda Lectura',
      needMoreScansHint: 'Realiza al menos un escaneo más para comparar dos fotografías guardadas entre sí.',
      color1Label: 'Color de Aura 1',
      color2Label: 'Color de Aura 2',
      aura1Badge: 'Aura 1',
      aura2Badge: 'Aura 2',
      teaserLabel: 'Adelanto energético',
      teaserSame: 'Ambas luces laten en la misma octava vibratoria, creando un espejo de comprensión inmediata.',
      teaserDiff: 'Sus campos forman un puente armónico donde la luz de uno equilibra la intensidad del otro.',
      resultTitle: 'Resultado de Resonancia',
      sameColorDesc: 'Alta sincronía magnética y espejo energético. Comparten propósitos y vibran en una frecuencia muy afín.',
      diffColorDesc: 'Complementariedad armónica. Sus cualidades se equilibran mutuamente, aportando estabilidad y crecimiento compartido.',
      affinitySame: 'Afinidad cromática: 96% · Armonía elevada',
      affinityDiff: 'Afinidad cromática: 89% · Armonía elevada',
      lockedTitle: 'Análisis de Compatibilidad Completo',
      lockedDesc:
        'Desbloquea el acceso completo para revelar el porcentaje exacto de afinidad, la síntesis profunda, escaneos ilimitados y descargas PDF y audio.',
      lockedBtn: 'Desbloquear Acceso Completo',
    },
    footer: {
      realVisits: 'Visitas reales:',
      creatorExclusionActive: 'Exclusión de creador activa (desactivar)',
      creatorExclusionEnable: '¿Eres el creador? Excluir mis visitas',
      creatorPanelActive: 'Panel del Creador (activo)',
      creatorAccess: 'Acceso Creador',
      cafecitoQuote: 'Si te gustó este sitio o te sentiste identificado con la descripción, invítame a un cafecito',
      cafecitoUnlockNote: 'Con tu invitación al cafecito también desbloqueas el acceso completo e ilimitado a toda la aplicación.',
      cafecitoButton: 'Invitar un Cafecito',
      alreadyInvited: '¿Ya invitaste? Activar acceso',
      tagline: 'Descubre tu Aura · Lectura e Interpretación de Campos Energéticos',
    },
    unlockModal: {
      title: 'Desbloquea Descubre tu Aura',
      subtitle: 'Tu invitación al cafecito desbloquea toda la aplicación · Sin suscripciones',
      benefit1: 'Escaneos ilimitados',
      benefit2: 'Exportar informe en PDF',
      benefit3: 'Audio frecuencia Solfeggio (.wav)',
      benefit4: 'Compatibilidad energética completa',
      step1Title: '1. Invita tu cafecito (pago único)',
      mpSubtitle: 'Argentina · Pago único',
      paypalSubtitle: '$1.99 USD · Pago único',
      step2Title: '2. Activa tu acceso',
      tabReceipt: 'Ya pagué (Comprobante)',
      tabCode: 'Tengo un código',
      paidMp: 'Pagué con Mercado Pago',
      paidPaypal: 'Pagué con PayPal',
      refLabel: 'N° de operación o comprobante',
      refPlaceholder: 'Ej. 982341205 o ID de transacción PayPal',
      emailLabel: 'Tu email (opcional, para respaldo)',
      emailPlaceholder: 'tu@email.com',
      activatingBtn: 'Activando...',
      confirmUnlockBtn: 'Confirmar Pago y Desbloquear',
      codeLabel: 'Código de activación (PayPal o creador)',
      codePlaceholder: 'Ingresa tu código',
      validatingBtn: 'Validando...',
      activateCodeBtn: 'Activar Código',
    },
    cafecitoModal: {
      title: 'Invitar un Cafecito',
      subtitle: 'Elige tu medio de pago preferido',
      body: 'Gracias por valorar este proyecto. Con tu invitación al cafecito también desbloqueas el acceso completo e ilimitado a toda la aplicación:',
      mpLabel: 'Mercado Pago',
      paypalLabel: 'PayPal',
      alreadyInvitedLink: '¿Ya realizaste tu invitación? Activa tu acceso completo aquí',
    },
    creatorModal: {
      title: 'Panel del Creador',
      subtitleActive: 'Gestiona estadísticas de visitas, códigos y comprobantes',
      subtitleLogin: 'Ingresa el código de creador para habilitar tu acceso y excluir tus visitas',
      pinLabel: 'Código de Creador',
      verifyingBtn: 'Verificando...',
      loginBtn: 'Ingresar al Panel',
      unlockedUsers: 'Usuarios Desbloqueados',
      activeClaims: 'Comprobantes Activos',
      codesTitle: 'Códigos de Activación',
      oneUseBtn: '1 Uso',
      multiUseBtn: 'Multi-uso',
      multiUseLabel: 'Multi-uso',
      usedLabel: 'Usado',
      availableLabel: 'Disponible',
      noCodes: 'Aún no generaste códigos.',
      claimsTitle: 'Comprobantes Reportados',
      noEmail: 'Sin email',
      statusActive: 'Activo',
      statusRevoked: 'Revocado',
      revokeBtn: 'Revocar',
      noClaims: 'Sin comprobantes registrados todavía.',
      logoutBtn: 'Cerrar sesión de creador',
      visitsTab: 'Visitas y Países',
      consultationsTab: 'Consultas Realizadas',
      codesTab: 'Códigos y Pagos',
      countriesTitle: 'Visitas por País',
      consultationsTitle: 'Historial de Consultas de Aura',
      noConsultations: 'Aún no se han registrado consultas en el sistema.',
      refreshStatsBtn: 'Actualizar Datos',
      testHitBtn: '+1 Probar Contador',
      calibrateBtn: 'Ajustar Base',
      excludeVisitsLabel: 'Excluir mis visitas al navegar',
      uniqueVisitorsLabel: 'Visitantes Únicos',
      activeCountriesLabel: 'Países Registrados',
      totalConsultationsLabel: 'Lecturas Realizadas',
      recentVisitsTitle: 'Visitas Recientes en Vivo',
    },
    toasts: {
      audioExported: 'Audio de frecuencia áurica (.wav) descargado correctamente.',
      audioExportError: 'No se pudo generar el archivo de audio.',
      cameraError: 'No se pudo acceder a la cámara. Revisa los permisos o sube una foto.',
      scanErrorPrefix: 'No se pudo completar el escaneo: ',
      voiceUnavailable: 'No se pudo reproducir la narración de voz.',
      historyCleared: 'Historial eliminado.',
      creatorExcluded: 'Exclusión de creador activada: tus visitas no suman al contador.',
      creatorIncluded: 'Exclusión de creador desactivada.',
      creatorPinRequired: 'Ingresa el código de creador para activar la exclusión de visitas.',
      codeRequired: 'Ingresa tu código de activación.',
      codeError: 'No se pudo validar el código.',
      unlockedSuccess: '¡Acceso Completo desbloqueado! Ya puedes escanear y exportar sin límites.',
      refTooShort: 'Ingresa el número de operación o comprobante (mínimo 6 caracteres).',
      claimError: 'No se pudo registrar el comprobante.',
      claimSuccess: '¡Gracias por tu apoyo! Tu Acceso Completo quedó activado.',
      pinTooShort: 'Ingresa el código de creador válido.',
      creatorLoggedIn: 'Sesión de creador activada y visitas excluidas del contador.',
      codeGeneratedPrefix: 'Código generado: ',
      codeGenerateError: 'No se pudo generar el código.',
      claimRevoked: 'Comprobante revocado.',
      claimRevokeError: 'Error al revocar el comprobante.',
      creatorLoggedOut: 'Sesión de creador cerrada.',
      copiedPrefix: 'Copiado: ',
      postcardSaved: 'Postal de aura descargada. ¡Compártela en WhatsApp o Instagram!',
      postcardError: 'No se pudo generar la postal de aura.',
      frequencyError: 'No se pudo activar el sonido armónico en este navegador.',
      selectPhotoFirst: 'Elige una foto de tu galería o tómate una con la cámara antes de analizar.',
    },
  },
  en: {
    appName: 'Discover Your Aura',
    pageTitle: 'Discover Your Aura - Energy Field Reading & Interpretation',
    speechLocale: 'en-US',
    welcomeSpeechText:
      'Welcome to Discover Your Aura... Pause for a moment... and breathe deeply. The aura is the luminous, subtle field that surrounds every person, every animal, and every cherished keepsake. Within its hues and frequencies lie reflections of your emotional state, your inner clarity, and the balance of your chakras. Through your camera or photographs, we reveal the deeper meaning of your light... to help you understand your essence... and harmonize your energy.',
    nav: {
      scanner: 'Scanner',
      history: 'History',
      guide: 'Color Guide',
      compatibility: 'Compatibility',
      compatibilityShort: 'Affinity',
      scanCta: 'Scan Aura',
      listenWelcomeTitle: 'Listen to voice introduction',
      toggleThemeTitle: 'Switch light or dark theme',
      languageLabel: 'Language',
      mobileNavLabel: 'Mobile navigation',
    },
    hero: {
      eyebrow: 'Energy Reading · Chakras · Subtle Colorimetry',
      titleBefore: 'Discover the light ',
      titleEmphasis: 'radiating from your essence',
      subtitle:
        'Capture with your camera or upload a photograph to reveal the auric hues of people, animals, and family keepsakes with deep interpretation.',
    },
    scanner: {
      step1Title: '1. Choose who or what you wish to scan',
      person: 'Person',
      animal: 'Animal',
      relic: 'Heirloom or Keepsake',
      nameLabel: 'Name or description (optional)',
      namePlaceholder: 'E.g. Mary / My pet / Family keepsake',
      step2Title: '2. Capture or upload an image',
      presetsTab: 'Samples',
      uploadTab: 'Gallery',
      cameraTab: 'Camera',
      takePhoto: 'Take Photo',
      cancel: 'Cancel',
      uploadPrompt: 'Tap to choose a photo from your gallery',
      uploadHint: 'PNG, JPG, or WEBP up to 20MB',
      previewAlt: 'Selected preview',
      preset1Name: 'Sophia - Meditation',
      preset1Desc: 'Serene sunset portrait',
      preset2Name: 'Carlita',
      preset2Desc: 'Sweet, perceptive little cat',
      preset3Name: 'Family Heirloom',
      preset3Desc: 'Keepsake filled with memory',
      creatorModeBadge: 'Creator Mode · Unlimited Access',
      fullAccessBadge: 'Full Access Active',
      freeRemainingSingular: '1 free reading remaining',
      freeRemainingPlural: '{count} free readings remaining',
      freeCompletedBadge: 'Free readings used',
      unlockCtaInline: 'Unlock Full Access',
      analyzingBtn: 'Analyzing Auric Frequency...',
      unlockToContinueBtn: 'Unlock to Continue Scanning',
      detectNowBtn: 'Detect Aura Now',
      decodingText: 'Decoding chromatic spectrum...',
      resetBtn: 'Reset',
      intentionLabel: 'What energy are you seeking today? (optional)',
      intentions: {
        calm: 'Calm',
        love: 'Love',
        clarity: 'Clarity',
        protection: 'Protection',
      },
    },
    results: {
      readingPrefix: 'Auric Reading',
      typeRelic: 'Heirloom or Keepsake',
      typePerson: 'Person',
      typeAnimal: 'Animal',
      stopVoice: 'Stop Voice',
      listenInterpretation: 'Listen Voice',
      listenFrequency: 'Live Frequency',
      pauseFrequency: 'Pause Frequency',
      sharePostcard: 'Share Card',
      generatingPostcard: 'Creating card...',
      exportPdf: 'Export PDF',
      generatingAudio: 'Generating...',
      exportAudio: 'Download Audio (.wav)',
      newScan: 'New Scan',
      vibration: 'Vibration',
      energyCenter: 'Energy Center',
      primaryColor: 'Primary Color',
      secondaryColor: 'Secondary Color',
      viewOriginal: 'View original',
      viewWithAura: 'View with aura',
      summaryTitle: 'Energy Summary',
      auraShape: 'Aura Shape',
      element: 'Element',
      intentionBadgePrefix: 'Intention:',
      interpretationTitle: 'Aura Color Interpretation',
      layersTitle: 'Auric Field Layers',
      layersShow: 'Show 4 layers',
      layersHide: 'Hide layers',
      recommendationsTitle: 'Guidance to Harmonize Energy',
      speechIntroPrefix: 'Aura reading for',
      speechPrimaryPrefix: 'Primary color:',
      speechSummaryPrefix: 'Energy summary:',
      speechDeepPrefix: 'Deep interpretation:',
    },
    history: {
      title: 'Reading History',
      subtitle: 'Your scans saved locally on this device.',
      confirmDelete: 'Confirm delete',
      cancel: 'Cancel',
      clear: 'Clear',
      emptyText: 'You have no saved readings yet.',
      emptyCta: 'Scan your first aura',
      deleteItemTitle: 'Delete reading',
      vibrationLabel: 'Vibration',
    },
    guide: {
      title: 'Aura Colors & Chakras Guide',
      subtitle: 'Emotional, mental, and spiritual meaning of each hue in the auric field.',
      dictionary: [
        {
          color: 'Violet / Indigo',
          hex: '#7c3aed',
          chakra: 'Third Eye (Ajna) / Crown (Sahasrara)',
          meaning: 'Deep spirituality, heightened intuition, empathy, and inner wisdom.',
        },
        {
          color: 'Deep Blue',
          hex: '#2563eb',
          chakra: 'Throat (Vishuddha)',
          meaning: 'Inner peace, mental clarity, sincere communication, serenity, and honesty.',
        },
        {
          color: 'Emerald Green',
          hex: '#059669',
          chakra: 'Heart (Anahata)',
          meaning: 'Healing, compassion, unconditional love, emotional balance, and bond with nature.',
        },
        {
          color: 'Gold / Solar Yellow',
          hex: '#d97706',
          chakra: 'Solar Plexus (Manipura)',
          meaning: 'Personal power, vital joy, bright intellect, optimism, and calm leadership.',
        },
        {
          color: 'Rose Quartz',
          hex: '#db2777',
          chakra: 'Heart / Affection',
          meaning: 'Artistic sensitivity, tenderness, pure affection, relational harmony, and loving receptivity.',
        },
        {
          color: 'Radiant Orange',
          hex: '#ea580c',
          chakra: 'Sacral (Svadhisthana)',
          meaning: 'Overflowing creativity, enthusiasm, social vitality, adventure, and passion for life.',
        },
        {
          color: 'Intense Red',
          hex: '#dc2626',
          chakra: 'Root (Muladhara)',
          meaning: 'Grounded life force, courage, determination, drive, and strong physical resilience.',
        },
        {
          color: 'White / Crystalline',
          hex: '#e2e8f0',
          chakra: 'Synthesis of Higher Centers',
          meaning: 'Spiritual purity, protection, absolute clarity, transcendent peace, and alignment.',
        },
      ],
    },
    compatibility: {
      title: 'Compatibility & Resonance',
      subtitle: 'Compare two saved readings or two auric colors to discover their energetic affinity.',
      modeColors: 'By Colors',
      modeSaved: 'My Readings',
      scan1Label: 'First Reading',
      scan2Label: 'Second Reading',
      needMoreScansHint: 'Complete one more scan to compare two saved photographs side by side.',
      color1Label: 'Aura Color 1',
      color2Label: 'Aura Color 2',
      aura1Badge: 'Aura 1',
      aura2Badge: 'Aura 2',
      teaserLabel: 'Energy preview',
      teaserSame: 'Both lights pulse on the same vibrational octave, creating a mirror of intuitive understanding.',
      teaserDiff: 'Your fields form a luminous bridge where one presence balances the intensity of the other.',
      resultTitle: 'Resonance Result',
      sameColorDesc: 'High magnetic synchrony and energetic mirror. You share common purpose and vibrate at a closely aligned frequency.',
      diffColorDesc: 'Harmonic complementarity. Your qualities balance one another, bringing stability and shared growth.',
      affinitySame: 'Chromatic affinity: 96% · High harmony',
      affinityDiff: 'Chromatic affinity: 89% · High harmony',
      lockedTitle: 'Full Compatibility Analysis',
      lockedDesc:
        'Unlock full access to reveal exact affinity percentages, deep synthesis, unlimited scans, and PDF and audio downloads.',
      lockedBtn: 'Unlock Full Access',
    },
    footer: {
      realVisits: 'Real visits:',
      creatorExclusionActive: 'Creator exclusion active (disable)',
      creatorExclusionEnable: 'Are you the creator? Exclude my visits',
      creatorPanelActive: 'Creator Panel (active)',
      creatorAccess: 'Creator Access',
      cafecitoQuote: 'If you enjoyed this site or resonated with your reading, buy me a coffee',
      cafecitoUnlockNote: 'By buying me a coffee, you also unlock unlimited full access to the entire app.',
      cafecitoButton: 'Buy Me a Coffee',
      alreadyInvited: 'Already supported? Activate access',
      tagline: 'Discover Your Aura · Reading & Interpretation of Energy Fields',
    },
    unlockModal: {
      title: 'Unlock Discover Your Aura',
      subtitle: 'Buying a coffee unlocks the entire app · One-time, no subscriptions',
      benefit1: 'Unlimited aura scans',
      benefit2: 'Export reading to PDF',
      benefit3: 'Solfeggio frequency audio (.wav)',
      benefit4: 'Full energy compatibility',
      step1Title: '1. Support with a coffee (one-time)',
      mpSubtitle: 'Argentina · One-time',
      paypalSubtitle: '$1.99 USD · One-time',
      step2Title: '2. Activate your access',
      tabReceipt: 'I already paid (Receipt)',
      tabCode: 'I have a code',
      paidMp: 'Paid via Mercado Pago',
      paidPaypal: 'Paid via PayPal',
      refLabel: 'Transaction or receipt number',
      refPlaceholder: 'E.g. PayPal Transaction ID or reference',
      emailLabel: 'Your email (optional, for backup)',
      emailPlaceholder: 'you@email.com',
      activatingBtn: 'Activating...',
      confirmUnlockBtn: 'Confirm & Unlock Full Access',
      codeLabel: 'Activation code (PayPal or creator)',
      codePlaceholder: 'Enter your code',
      validatingBtn: 'Validating...',
      activateCodeBtn: 'Activate Code',
    },
    cafecitoModal: {
      title: 'Buy Me a Coffee',
      subtitle: 'Choose your preferred payment method',
      body: 'Thank you for appreciating this project. Treating me to a coffee also unlocks unlimited full access to the entire application:',
      mpLabel: 'Mercado Pago',
      paypalLabel: 'PayPal',
      alreadyInvitedLink: 'Already completed your coffee? Activate full access here',
    },
    creatorModal: {
      title: 'Creator Panel',
      subtitleActive: 'Manage visit stats, codes, and payment claims',
      subtitleLogin: 'Enter the creator code to enable unlimited access and exclude your visits',
      pinLabel: 'Creator Code',
      verifyingBtn: 'Verifying...',
      loginBtn: 'Enter Panel',
      unlockedUsers: 'Unlocked Users',
      activeClaims: 'Active Receipts',
      codesTitle: 'Activation Codes',
      oneUseBtn: '1 Use',
      multiUseBtn: 'Multi-use',
      multiUseLabel: 'Multi-use',
      usedLabel: 'Used',
      availableLabel: 'Available',
      noCodes: 'No generated codes yet.',
      claimsTitle: 'Reported Receipts',
      noEmail: 'No email',
      statusActive: 'Active',
      statusRevoked: 'Revoked',
      revokeBtn: 'Revoke',
      noClaims: 'No receipts recorded yet.',
      logoutBtn: 'Sign out of creator mode',
      visitsTab: 'Visits & Countries',
      consultationsTab: 'Consultations Log',
      codesTab: 'Codes & Payments',
      countriesTitle: 'Visits by Country',
      consultationsTitle: 'Aura Consultations Log',
      noConsultations: 'No consultations recorded in the system yet.',
      refreshStatsBtn: 'Refresh Stats',
      testHitBtn: '+1 Test Hit',
      calibrateBtn: 'Calibrate Base',
      excludeVisitsLabel: 'Exclude my own visits while browsing',
      uniqueVisitorsLabel: 'Unique Visitors',
      activeCountriesLabel: 'Active Countries',
      totalConsultationsLabel: 'Total Aura Readings',
      recentVisitsTitle: 'Live Recent Visits',
    },
    toasts: {
      audioExported: 'Auric frequency audio (.wav) downloaded successfully.',
      audioExportError: 'Could not generate the audio file.',
      cameraError: 'Unable to access the camera. Check permissions or upload a photo.',
      scanErrorPrefix: 'Could not complete the scan: ',
      voiceUnavailable: 'Unable to play voice narration.',
      historyCleared: 'History cleared.',
      creatorExcluded: 'Creator exclusion enabled: your visits will not be counted.',
      creatorIncluded: 'Creator exclusion disabled.',
      creatorPinRequired: 'Enter the creator code to exclude your visits from the counter.',
      codeRequired: 'Please enter your activation code.',
      codeError: 'Could not validate the code.',
      unlockedSuccess: 'Full Access unlocked! You can now scan and export without limits.',
      refTooShort: 'Please enter a valid transaction or receipt ID (at least 6 characters).',
      claimError: 'Could not register the receipt.',
      claimSuccess: 'Thank you for your support! Your Full Access is now active.',
      pinTooShort: 'Please enter a valid creator code.',
      creatorLoggedIn: 'Creator session active and visits excluded from counter.',
      codeGeneratedPrefix: 'Generated code: ',
      codeGenerateError: 'Could not generate code.',
      claimRevoked: 'Receipt revoked.',
      claimRevokeError: 'Error revoking receipt.',
      creatorLoggedOut: 'Signed out of creator mode.',
      copiedPrefix: 'Copied: ',
      postcardSaved: 'Aura postcard downloaded! Ready to share on WhatsApp or Instagram.',
      postcardError: 'Could not create the aura postcard.',
      frequencyError: 'Unable to play live harmonic sound in this browser.',
      selectPhotoFirst: 'Please select a photo from your gallery or take one with the camera first.',
    },
  },
  pt: {
    appName: 'Descubra sua Aura',
    pageTitle: 'Descubra sua Aura - Leitura e Interpretação de Auras',
    speechLocale: 'pt-BR',
    welcomeSpeechText:
      'Bem-vindo ao Descubra sua Aura... Pare por um instante... e respire fundo. A aura é o campo luminoso e sutil que envolve cada pessoa, cada animal e cada relíquia carregada de memória. Em seus matizes e frequências refletem-se seu estado emocional, sua clareza interior e o equilíbrio dos seus chakras. Através da sua câmera ou fotografias, revelamos o significado profundo da sua luz... para ajudá-lo a compreender sua essência... e harmonizar sua energia.',
    nav: {
      scanner: 'Scanner',
      history: 'Histórico',
      guide: 'Guia Cromático',
      compatibility: 'Compatibilidade',
      compatibilityShort: 'Afinidade',
      scanCta: 'Escanear Aura',
      listenWelcomeTitle: 'Ouvir apresentação em voz',
      toggleThemeTitle: 'Alternar tema claro ou escuro',
      languageLabel: 'Idioma',
      mobileNavLabel: 'Navegação móvel',
    },
    hero: {
      eyebrow: 'Leitura Energética · Chakras · Colorimetria Sutil',
      titleBefore: 'Descubra a luz ',
      titleEmphasis: 'que irradia sua essência',
      subtitle:
        'Capture com sua câmera ou envie uma fotografia para revelar os matizes áuricos de pessoas, animais e relíquias familiares com interpretação profunda.',
    },
    scanner: {
      step1Title: '1. Escolha quem ou o que deseja escanear',
      person: 'Pessoa',
      animal: 'Animal',
      relic: 'Relíquia ou Lembrança',
      nameLabel: 'Nome ou descrição (opcional)',
      namePlaceholder: 'Ex. Maria / Meu pet / Lembrança de família',
      step2Title: '2. Capture ou envie uma imagem',
      presetsTab: 'Exemplos',
      uploadTab: 'Galeria',
      cameraTab: 'Câmera',
      takePhoto: 'Tirar Foto',
      cancel: 'Cancelar',
      uploadPrompt: 'Toque para escolher uma foto da galeria',
      uploadHint: 'PNG, JPG ou WEBP até 20MB',
      previewAlt: 'Prévia selecionada',
      preset1Name: 'Sofia - Meditação',
      preset1Desc: 'Retrato sereno ao entardecer',
      preset2Name: 'Carlita',
      preset2Desc: 'Gatinha perceptiva e doce',
      preset3Name: 'Relíquia Familiar',
      preset3Desc: 'Lembrança com memória afetiva',
      creatorModeBadge: 'Modo Criador · Acesso Ilimitado',
      fullAccessBadge: 'Acesso Completo Ativo',
      freeRemainingSingular: '1 leitura gratuita restante',
      freeRemainingPlural: '{count} leituras gratuitas restantes',
      freeCompletedBadge: 'Leituras gratuitas concluídas',
      unlockCtaInline: 'Desbloquear Acesso Completo',
      analyzingBtn: 'Analisando Frequência Áurica...',
      unlockToContinueBtn: 'Desbloquear para Continuar Escaneando',
      detectNowBtn: 'Detectar Aura Agora',
      decodingText: 'Decodificando espectro cromático...',
      resetBtn: 'Reiniciar',
      intentionLabel: 'Qual energia você busca hoje? (opcional)',
      intentions: {
        calm: 'Calma',
        love: 'Amor',
        clarity: 'Clareza',
        protection: 'Proteção',
      },
    },
    results: {
      readingPrefix: 'Leitura Áurica',
      typeRelic: 'Relíquia ou Lembrança',
      typePerson: 'Pessoa',
      typeAnimal: 'Animal',
      stopVoice: 'Parar Voz',
      listenInterpretation: 'Ouvir Voz',
      listenFrequency: 'Frequência ao Vivo',
      pauseFrequency: 'Pausar Frequência',
      sharePostcard: 'Compartilhar Postal',
      generatingPostcard: 'Criando postal...',
      exportPdf: 'Exportar PDF',
      generatingAudio: 'Gerando...',
      exportAudio: 'Baixar Áudio (.wav)',
      newScan: 'Novo Escaneamento',
      vibration: 'Vibração',
      energyCenter: 'Centro Energético',
      primaryColor: 'Cor Principal',
      secondaryColor: 'Cor Secundária',
      viewOriginal: 'Ver original',
      viewWithAura: 'Ver com aura',
      summaryTitle: 'Resumo Energético',
      auraShape: 'Forma da Aura',
      element: 'Elemento',
      intentionBadgePrefix: 'Intenção:',
      interpretationTitle: 'Interpretação da Cor da Aura',
      layersTitle: 'Camadas do Campo Áurico',
      layersShow: 'Ver 4 camadas',
      layersHide: 'Ocultar camadas',
      recommendationsTitle: 'Sugestões para Harmonizar a Energia',
      speechIntroPrefix: 'Leitura de aura para',
      speechPrimaryPrefix: 'Cor principal:',
      speechSummaryPrefix: 'Resumo energético:',
      speechDeepPrefix: 'Interpretação profunda:',
    },
    history: {
      title: 'Histórico de Leituras',
      subtitle: 'Seus escaneamentos salvos localmente neste dispositivo.',
      confirmDelete: 'Confirmar exclusão',
      cancel: 'Cancelar',
      clear: 'Limpar',
      emptyText: 'Você ainda não tem leituras salvas.',
      emptyCta: 'Escanear sua primeira aura',
      deleteItemTitle: 'Excluir leitura',
      vibrationLabel: 'Vibração',
    },
    guide: {
      title: 'Enciclopédia de Cores e Chakras',
      subtitle: 'Significado emocional, mental e espiritual de cada tonalidade no campo áurico.',
      dictionary: [
        {
          color: 'Violeta / Índigo',
          hex: '#7c3aed',
          chakra: 'Terceiro Olho (Ajna) / Coronário (Sahasrara)',
          meaning: 'Alta espiritualidade, intuição desenvolvida, conexão profunda, empatia e sabedoria interior.',
        },
        {
          color: 'Azul Profundo',
          hex: '#2563eb',
          chakra: 'Laríngeo (Vishuddha)',
          meaning: 'Paz interior, clareza mental, comunicação sincera, serenidade e honestidade.',
        },
        {
          color: 'Verde Esmeralda',
          hex: '#059669',
          chakra: 'Cardíaco (Anahata)',
          meaning: 'Cura, compaixão, amor incondicional, equilíbrio emocional e conexão com a natureza.',
        },
        {
          color: 'Dourado / Amarelo Solar',
          hex: '#d97706',
          chakra: 'Plexo Solar (Manipura)',
          meaning: 'Poder pessoal, alegria vital, intelecto brilhante, otimismo e liderança serena.',
        },
        {
          color: 'Rosa Quartzo',
          hex: '#db2777',
          chakra: 'Coração / Afetividade',
          meaning: 'Sensibilidade artística, ternura, afeto puro, harmonia nos vínculos e receptividade amorosa.',
        },
        {
          color: 'Laranja Radiante',
          hex: '#ea580c',
          chakra: 'Sacro (Svadhisthana)',
          meaning: 'Criatividade transbordante, entusiasmo, vitalidade social, aventura e paixão pela vida.',
        },
        {
          color: 'Vermelho Intenso',
          hex: '#dc2626',
          chakra: 'Raiz (Muladhara)',
          meaning: 'Força vital terrena, coragem, determinação, impulso e grande resistência física.',
        },
        {
          color: 'Branco / Cristalino',
          hex: '#e2e8f0',
          chakra: 'Síntese dos Centros Superiores',
          meaning: 'Pureza espiritual, proteção, clareza absoluta, paz transcendente e alinhamento.',
        },
      ],
    },
    compatibility: {
      title: 'Compatibilidade e Ressonância',
      subtitle: 'Compare duas leituras salvas ou duas cores áuricas para conhecer sua afinidade.',
      modeColors: 'Por Cores',
      modeSaved: 'Minhas Leituras',
      scan1Label: 'Primeira Leitura',
      scan2Label: 'Segunda Leitura',
      needMoreScansHint: 'Faça mais um escaneamento para comparar duas fotos salvas entre si.',
      color1Label: 'Cor da Aura 1',
      color2Label: 'Cor da Aura 2',
      aura1Badge: 'Aura 1',
      aura2Badge: 'Aura 2',
      teaserLabel: 'Prévia energética',
      teaserSame: 'Ambas as luzes vibram na mesma oitava energética, criando um espelho de sintonia natural.',
      teaserDiff: 'Seus campos formam uma ponte luminosa onde uma energia equilibra a intensidade da outra.',
      resultTitle: 'Resultado de Ressonância',
      sameColorDesc: 'Alta sincronia magnética e espelho energético. Compartilham propósitos e vibram em uma frequência muito afim.',
      diffColorDesc: 'Complementaridade harmônica. Suas qualidades se equilibram mutuamente, trazendo estabilidade e crescimento compartilhado.',
      affinitySame: 'Afinidade cromática: 96% · Harmonia elevada',
      affinityDiff: 'Afinidade cromática: 89% · Harmonia elevada',
      lockedTitle: 'Análise Completa de Compatibilidade',
      lockedDesc:
        'Desbloqueie o acesso completo para revelar a porcentagem exata de afinidade, síntese profunda, escaneamentos ilimitados e download em PDF e áudio.',
      lockedBtn: 'Desbloquear Acesso Completo',
    },
    footer: {
      realVisits: 'Visitas reais:',
      creatorExclusionActive: 'Exclusão de criador ativa (desativar)',
      creatorExclusionEnable: 'É o criador? Excluir minhas visitas',
      creatorPanelActive: 'Painel do Criador (ativo)',
      creatorAccess: 'Acesso Criador',
      cafecitoQuote: 'Se você gostou deste site ou se identificou com a descrição, pague um cafezinho',
      cafecitoUnlockNote: 'Ao pagar um cafezinho, você também desbloqueia o acesso completo e ilimitado a todo o aplicativo.',
      cafecitoButton: 'Pagar um Cafezinho',
      alreadyInvited: 'Já apoiou? Ativar acesso',
      tagline: 'Descubra sua Aura · Leitura e Interpretação de Campos Energéticos',
    },
    unlockModal: {
      title: 'Desbloqueie Descubra sua Aura',
      subtitle: 'Seu cafezinho desbloqueia todo o aplicativo · Sem assinaturas',
      benefit1: 'Escaneamentos ilimitados',
      benefit2: 'Exportar relatório em PDF',
      benefit3: 'Áudio frequência Solfeggio (.wav)',
      benefit4: 'Compatibilidade energética completa',
      step1Title: '1. Pague um cafezinho (pagamento único)',
      mpSubtitle: 'Argentina · Pagamento único',
      paypalSubtitle: '$1.99 USD · Pagamento único',
      step2Title: '2. Ative seu acesso',
      tabReceipt: 'Já paguei (Comprovante)',
      tabCode: 'Tenho um código',
      paidMp: 'Paguei com Mercado Pago',
      paidPaypal: 'Paguei com PayPal',
      refLabel: 'N° da operação ou comprovante',
      refPlaceholder: 'Ex. ID da transação PayPal ou comprovante',
      emailLabel: 'Seu e-mail (opcional, para respaldo)',
      emailPlaceholder: 'voce@email.com',
      activatingBtn: 'Ativando...',
      confirmUnlockBtn: 'Confirmar e Desbloquear',
      codeLabel: 'Código de ativação (PayPal ou criador)',
      codePlaceholder: 'Digite seu código',
      validatingBtn: 'Validando...',
      activateCodeBtn: 'Ativar Código',
    },
    cafecitoModal: {
      title: 'Pagar um Cafezinho',
      subtitle: 'Escolha seu meio de pagamento preferido',
      body: 'Obrigado por valorizar este projeto. Ao me pagar um cafezinho, você também desbloqueia o acesso completo e ilimitado a todo o aplicativo:',
      mpLabel: 'Mercado Pago',
      paypalLabel: 'PayPal',
      alreadyInvitedLink: 'Já realizou seu apoio? Ative o acesso completo aqui',
    },
    creatorModal: {
      title: 'Painel do Criador',
      subtitleActive: 'Gerencie estatísticas, códigos e comprovantes',
      subtitleLogin: 'Digite o código de criador para liberar acesso e excluir suas visitas',
      pinLabel: 'Código do Criador',
      verifyingBtn: 'Verificando...',
      loginBtn: 'Entrar no Painel',
      unlockedUsers: 'Usuários Desbloqueados',
      activeClaims: 'Comprovantes Ativos',
      codesTitle: 'Códigos de Ativação',
      oneUseBtn: '1 Uso',
      multiUseBtn: 'Multi-uso',
      multiUseLabel: 'Multi-uso',
      usedLabel: 'Usado',
      availableLabel: 'Disponível',
      noCodes: 'Nenhum código gerado ainda.',
      claimsTitle: 'Comprovantes Reportados',
      noEmail: 'Sem e-mail',
      statusActive: 'Ativo',
      statusRevoked: 'Revogado',
      revokeBtn: 'Revogar',
      noClaims: 'Nenhum comprovante registrado ainda.',
      logoutBtn: 'Sair do modo criador',
      visitsTab: 'Visitas e Países',
      consultationsTab: 'Consultas Realizadas',
      codesTab: 'Códigos e Pagamentos',
      countriesTitle: 'Visitas por País',
      consultationsTitle: 'Histórico de Consultas de Aura',
      noConsultations: 'Nenhuma consulta registrada no sistema ainda.',
      refreshStatsBtn: 'Atualizar Dados',
      testHitBtn: '+1 Testar Contador',
      calibrateBtn: 'Ajustar Base',
      excludeVisitsLabel: 'Excluir minhas visitas ao navegar',
      uniqueVisitorsLabel: 'Visitantes Únicos',
      activeCountriesLabel: 'Países Registrados',
      totalConsultationsLabel: 'Leituras Realizadas',
      recentVisitsTitle: 'Visitas Recentes em Tempo Real',
    },
    toasts: {
      audioExported: 'Áudio de frequência áurica (.wav) baixado com sucesso.',
      audioExportError: 'Não foi possível gerar o arquivo de áudio.',
      cameraError: 'Não foi possível acessar a câmera. Verifique as permissões ou envie uma foto.',
      scanErrorPrefix: 'Não foi possível concluir o escaneamento: ',
      voiceUnavailable: 'Não foi possível reproduzir a narração de voz.',
      historyCleared: 'Histórico limpo.',
      creatorExcluded: 'Exclusão de criador ativada: suas visitas não somam no contador.',
      creatorIncluded: 'Exclusão de criador desativada.',
      creatorPinRequired: 'Digite o código do criador para ativar a exclusão de visitas.',
      codeRequired: 'Digite seu código de ativação.',
      codeError: 'Não foi possível validar o código.',
      unlockedSuccess: 'Acesso Completo desbloqueado! Agora você pode escanear e exportar sem limites.',
      refTooShort: 'Digite um número de operação válido (mínimo 6 caracteres).',
      claimError: 'Não foi possível registrar o comprovante.',
      claimSuccess: 'Obrigado pelo apoio! Seu Acesso Completo foi ativado.',
      pinTooShort: 'Digite um código de criador válido.',
      creatorLoggedIn: 'Sessão de criador ativa e visitas excluídas do contador.',
      codeGeneratedPrefix: 'Código gerado: ',
      codeGenerateError: 'Não foi possível gerar o código.',
      claimRevoked: 'Comprovante revogado.',
      claimRevokeError: 'Erro ao revocar o comprovante.',
      creatorLoggedOut: 'Sessão de criador encerrada.',
      copiedPrefix: 'Copiado: ',
      postcardSaved: 'Cartão de aura baixado! Compartilhe no WhatsApp ou Instagram.',
      postcardError: 'Não foi possível criar o cartão da aura.',
      frequencyError: 'Não foi possível reproduzir o som harmônico neste navegador.',
      selectPhotoFirst: 'Escolha uma foto da galeria ou tire uma pela câmera antes de analisar.',
    },
  },
  fr: {
    appName: 'Découvrez votre Aura',
    pageTitle: 'Découvrez votre Aura - Lecture et Interprétation des Auras',
    speechLocale: 'fr-FR',
    welcomeSpeechText:
      "Bienvenue dans Découvrez votre Aura... Prenez un instant... et respirez profondément. L'aura est le champ lumineux et subtil qui enveloppe chaque personne, chaque animal et chaque relique chargée de mémoire. Dans ses nuances et fréquences se reflètent votre état émotionnel, votre clarté intérieure et l'équilibre de vos chakras. À travers votre appareil photo ou vos photographies, nous révélons le sens profond de votre lumière... pour vous aider à comprendre votre essence... et harmoniser votre énergie.",
    nav: {
      scanner: 'Scanner',
      history: 'Historique',
      guide: 'Guide Chromatique',
      compatibility: 'Compatibilité',
      compatibilityShort: 'Affinité',
      scanCta: 'Scanner l’Aura',
      listenWelcomeTitle: 'Écouter la présentation vocale',
      toggleThemeTitle: 'Changer de thème clair ou sombre',
      languageLabel: 'Langue',
      mobileNavLabel: 'Navigation mobile',
    },
    hero: {
      eyebrow: 'Lecture Énergétique · Chakras · Colorimétrie Subtile',
      titleBefore: 'Découvrez la lumière ',
      titleEmphasis: 'qui rayonne de votre essence',
      subtitle:
        'Capturez avec votre caméra ou importez une photo pour révéler les nuances auriques des personnes, animaux et reliques familiales avec une interprétation approfondie.',
    },
    scanner: {
      step1Title: '1. Choisissez qui ou quoi scanner',
      person: 'Personne',
      animal: 'Animal',
      relic: 'Relique ou Souvenir',
      nameLabel: 'Nom ou description (optionnel)',
      namePlaceholder: 'Ex. Marie / Mon animal / Souvenir familial',
      step2Title: '2. Capturez ou importez une image',
      presetsTab: 'Exemples',
      uploadTab: 'Galerie',
      cameraTab: 'Caméra',
      takePhoto: 'Prendre Photo',
      cancel: 'Annuler',
      uploadPrompt: 'Touchez pour choisir une photo dans votre galerie',
      uploadHint: 'PNG, JPG ou WEBP jusqu’à 20 Mo',
      previewAlt: 'Aperçu sélectionné',
      preset1Name: 'Sophie - Méditation',
      preset1Desc: 'Portrait serein au crépuscule',
      preset2Name: 'Carlita',
      preset2Desc: 'Petite chatte douce et perceptive',
      preset3Name: 'Relique Familiale',
      preset3Desc: 'Souvenir chargé de mémoire',
      creatorModeBadge: 'Mode Créateur · Accès Illimité',
      fullAccessBadge: 'Accès Complet Actif',
      freeRemainingSingular: '1 lecture gratuite restante',
      freeRemainingPlural: '{count} lectures gratuites restantes',
      freeCompletedBadge: 'Lectures gratuites utilisées',
      unlockCtaInline: 'Débloquer l’Accès Complet',
      analyzingBtn: 'Analyse de la Fréquence Aurique...',
      unlockToContinueBtn: 'Débloquer pour Continuer',
      detectNowBtn: 'Détecter l’Aura Maintenant',
      decodingText: 'Décodage du spectre chromatique...',
      resetBtn: 'Réinitialiser',
      intentionLabel: 'Quelle énergie recherchez-vous aujourd’hui ? (optionnel)',
      intentions: {
        calm: 'Calme',
        love: 'Amour',
        clarity: 'Clarté',
        protection: 'Protection',
      },
    },
    results: {
      readingPrefix: 'Lecture Aurique',
      typeRelic: 'Relique ou Souvenir',
      typePerson: 'Personne',
      typeAnimal: 'Animal',
      stopVoice: 'Arrêter la Voix',
      listenInterpretation: 'Écouter la Voix',
      listenFrequency: 'Fréquence en Direct',
      pauseFrequency: 'Mettre en Pause',
      sharePostcard: 'Partager la Carte',
      generatingPostcard: 'Création...',
      exportPdf: 'Exporter PDF',
      generatingAudio: 'Génération...',
      exportAudio: 'Télécharger Audio (.wav)',
      newScan: 'Nouveau Scan',
      vibration: 'Vibration',
      energyCenter: 'Centre Énergétique',
      primaryColor: 'Couleur Principale',
      secondaryColor: 'Couleur Secondaire',
      viewOriginal: 'Voir l’original',
      viewWithAura: 'Voir avec aura',
      summaryTitle: 'Résumé Énergétique',
      auraShape: 'Forme de l’Aura',
      element: 'Élément',
      intentionBadgePrefix: 'Intention :',
      interpretationTitle: 'Interprétation de la Couleur d’Aura',
      layersTitle: 'Couches du Champ Aurique',
      layersShow: 'Voir les 4 couches',
      layersHide: 'Masquer les couches',
      recommendationsTitle: 'Conseils pour Harmoniser l’Énergie',
      speechIntroPrefix: 'Lecture d’aura pour',
      speechPrimaryPrefix: 'Couleur principale :',
      speechSummaryPrefix: 'Résumé énergétique :',
      speechDeepPrefix: 'Interprétation profonde :',
    },
    history: {
      title: 'Historique des Lectures',
      subtitle: 'Vos analyses enregistrées localement sur cet appareil.',
      confirmDelete: 'Confirmer la suppression',
      cancel: 'Annuler',
      clear: 'Effacer',
      emptyText: 'Vous n’avez pas encore de lectures enregistrées.',
      emptyCta: 'Scanner votre première aura',
      deleteItemTitle: 'Supprimer la lecture',
      vibrationLabel: 'Vibration',
    },
    guide: {
      title: 'Encyclopédie des Couleurs et Chakras',
      subtitle: 'Signification émotionnelle, mentale et spirituelle de chaque teinte du champ aurique.',
      dictionary: [
        {
          color: 'Violet / Indigo',
          hex: '#7c3aed',
          chakra: 'Troisième Œil (Ajna) / Couronne (Sahasrara)',
          meaning: 'Haute spiritualité, intuition développée, connexion profonde, empathie et sagesse intérieure.',
        },
        {
          color: 'Bleu Profond',
          hex: '#2563eb',
          chakra: 'Gorge (Vishuddha)',
          meaning: 'Paix intérieure, clarté mentale, communication sincère, sérénité et honnêteté.',
        },
        {
          color: 'Vert Émeraude',
          hex: '#059669',
          chakra: 'Cœur (Anahata)',
          meaning: 'Guérison, compassion, amour inconditionnel, équilibre émotionnel et lien avec la nature.',
        },
        {
          color: 'Or / Jaune Solaire',
          hex: '#d97706',
          chakra: 'Plexus Solaire (Manipura)',
          meaning: 'Force personnelle, joie vitale, esprit lumineux, optimisme et leadership serein.',
        },
        {
          color: 'Rose Quartz',
          hex: '#db2777',
          chakra: 'Cœur / Tendresse',
          meaning: 'Sensibilité artistique, douceur, affection pure, harmonie relationnelle et réceptivité aimante.',
        },
        {
          color: 'Orange Radieux',
          hex: '#ea580c',
          chakra: 'Sacré (Svadhisthana)',
          meaning: 'Créativité débordante, enthousiasme, vitalité sociale, aventure et passion de vivre.',
        },
        {
          color: 'Rouge Intense',
          hex: '#dc2626',
          chakra: 'Racine (Muladhara)',
          meaning: 'Force vitale ancrée, courage, détermination, élan et grande résistance physique.',
        },
        {
          color: 'Blanc / Cristallin',
          hex: '#e2e8f0',
          chakra: 'Synthèse des Centres Supérieurs',
          meaning: 'Pureté spirituelle, protection, clarté absolue, paix transcendante et alignement.',
        },
      ],
    },
    compatibility: {
      title: 'Compatibilité et Résonance',
      subtitle: 'Comparez deux lectures enregistrées ou deux couleurs auriques pour découvrir leur affinité.',
      modeColors: 'Par Couleurs',
      modeSaved: 'Mes Lectures',
      scan1Label: 'Première Lecture',
      scan2Label: 'Deuxième Lecture',
      needMoreScansHint: 'Effectuez un autre scan pour comparer deux photographies enregistrées.',
      color1Label: 'Couleur d’Aura 1',
      color2Label: 'Couleur d’Aura 2',
      aura1Badge: 'Aura 1',
      aura2Badge: 'Aura 2',
      teaserLabel: 'Aperçu énergétique',
      teaserSame: 'Vos lumières vibrent sur la même octave, créant un miroir de compréhension naturelle.',
      teaserDiff: 'Vos champs tissent un pont lumineux où chaque énergie équilibre l’intensité de l’autre.',
      resultTitle: 'Résultat de Résonance',
      sameColorDesc: 'Haute synchronie magnétique et miroir énergétique. Vous partagez des aspirations communes sur une fréquence très proche.',
      diffColorDesc: 'Complémentarité harmonique. Vos qualités s’équilibrent mutuellement, apportant stabilité et évolution partagée.',
      affinitySame: 'Affinité chromatique : 96% · Harmonie élevée',
      affinityDiff: 'Affinité chromatique : 89% · Harmonie élevée',
      lockedTitle: 'Analyse de Compatibilité Complète',
      lockedDesc:
        'Débloquez l’accès complet pour révéler le pourcentage exact d’affinité, la synthèse approfondie, les scans illimités et l’export PDF et audio.',
      lockedBtn: 'Débloquer l’Accès Complet',
    },
    footer: {
      realVisits: 'Visites réelles :',
      creatorExclusionActive: 'Exclusion créateur active (désactiver)',
      creatorExclusionEnable: 'Vous êtes le créateur ? Exclure mes visites',
      creatorPanelActive: 'Panneau Créateur (actif)',
      creatorAccess: 'Accès Créateur',
      cafecitoQuote: 'Si ce site vous a plu ou si votre lecture vous a parlé, offrez-moi un café',
      cafecitoUnlockNote: 'En offrant un café, vous débloquez également l’accès complet et illimité à toute l’application.',
      cafecitoButton: 'Offrir un Café',
      alreadyInvited: 'Déjà soutenu ? Activer l’accès',
      tagline: 'Découvrez votre Aura · Lecture et Interprétation des Champs Énergétiques',
    },
    unlockModal: {
      title: 'Débloquez Découvrez votre Aura',
      subtitle: 'Offrir un café débloque toute l’application · Paiement unique sans abonnement',
      benefit1: 'Scans illimités',
      benefit2: 'Exporter le rapport en PDF',
      benefit3: 'Audio fréquence Solfège (.wav)',
      benefit4: 'Compatibilité énergétique complète',
      step1Title: '1. Offrez un café (paiement unique)',
      mpSubtitle: 'Argentine · Paiement unique',
      paypalSubtitle: '$1.99 USD · Paiement unique',
      step2Title: '2. Activez votre accès',
      tabReceipt: 'J’ai payé (Reçu)',
      tabCode: 'J’ai un code',
      paidMp: 'Payé avec Mercado Pago',
      paidPaypal: 'Payé avec PayPal',
      refLabel: 'N° de transaction ou reçu',
      refPlaceholder: 'Ex. ID de transaction PayPal ou référence',
      emailLabel: 'Votre e-mail (optionnel)',
      emailPlaceholder: 'vous@email.com',
      activatingBtn: 'Activation...',
      confirmUnlockBtn: 'Confirmer et Débloquer',
      codeLabel: 'Code d’activation (PayPal ou créateur)',
      codePlaceholder: 'Entrez votre code',
      validatingBtn: 'Validation...',
      activateCodeBtn: 'Activer le Code',
    },
    cafecitoModal: {
      title: 'Offrir un Café',
      subtitle: 'Choisissez votre moyen de paiement',
      body: 'Merci de soutenir ce projet. En m’offrant un café, vous débloquez aussi l’accès complet et illimité à toute l’application :',
      mpLabel: 'Mercado Pago',
      paypalLabel: 'PayPal',
      alreadyInvitedLink: 'Déjà offert votre café ? Activez votre accès complet ici',
    },
    creatorModal: {
      title: 'Panneau Créateur',
      subtitleActive: 'Gérez les statistiques, codes et reçus',
      subtitleLogin: 'Entrez le code créateur pour activer votre accès et exclure vos visites',
      pinLabel: 'Code Créateur',
      verifyingBtn: 'Vérification...',
      loginBtn: 'Accéder au Panneau',
      unlockedUsers: 'Utilisateurs Débloqués',
      activeClaims: 'Reçus Actifs',
      codesTitle: 'Codes d’Activation',
      oneUseBtn: '1 Usage',
      multiUseBtn: 'Multi-usage',
      multiUseLabel: 'Multi-usage',
      usedLabel: 'Utilisé',
      availableLabel: 'Disponible',
      noCodes: 'Aucun code généré pour le moment.',
      claimsTitle: 'Reçus Signalés',
      noEmail: 'Sans e-mail',
      statusActive: 'Actif',
      statusRevoked: 'Révoqué',
      revokeBtn: 'Révoquer',
      noClaims: 'Aucun reçu enregistré pour le moment.',
      logoutBtn: 'Quitter le mode créateur',
      visitsTab: 'Visites & Pays',
      consultationsTab: 'Consultations',
      codesTab: 'Codes & Paiements',
      countriesTitle: 'Visites par Pays',
      consultationsTitle: 'Journal des Consultations d’Aura',
      noConsultations: 'Aucune consultation enregistrée pour l’instant.',
      refreshStatsBtn: 'Actualiser les Données',
      testHitBtn: '+1 Tester le Compteur',
      calibrateBtn: 'Calibrer la Base',
      excludeVisitsLabel: 'Exclure mes visites lors de la navigation',
      uniqueVisitorsLabel: 'Visiteurs Uniques',
      activeCountriesLabel: 'Pays Actifs',
      totalConsultationsLabel: 'Consultations Totales',
      recentVisitsTitle: 'Visites Récentes en Direct',
    },
    toasts: {
      audioExported: 'Audio de fréquence aurique (.wav) téléchargé avec succès.',
      audioExportError: 'Impossible de générer le fichier audio.',
      cameraError: 'Impossible d’accéder à la caméra. Vérifiez les permissions ou importez une photo.',
      scanErrorPrefix: 'Impossible de terminer l’analyse : ',
      voiceUnavailable: 'Impossible de lire la narration vocale.',
      historyCleared: 'Historique effacé.',
      creatorExcluded: 'Exclusion créateur activée : vos visites ne sont pas comptabilisées.',
      creatorIncluded: 'Exclusion créateur désactivée.',
      creatorPinRequired: 'Entrez le code créateur pour exclure vos visites du compteur.',
      codeRequired: 'Veuillez saisir votre code d’activation.',
      codeError: 'Impossible de valider le code.',
      unlockedSuccess: 'Accès complet débloqué ! Vous pouvez désormais scanner et exporter sans limite.',
      refTooShort: 'Saisissez un numéro de transaction valide (minimum 6 caractères).',
      claimError: 'Impossible d’enregistrer le reçu.',
      claimSuccess: 'Merci pour votre soutien ! Votre accès complet est activé.',
      pinTooShort: 'Saisissez un code créateur valide.',
      creatorLoggedIn: 'Session créateur active et visites exclues du compteur.',
      codeGeneratedPrefix: 'Code généré : ',
      codeGenerateError: 'Impossible de générer le code.',
      claimRevoked: 'Reçu révoqué.',
      claimRevokeError: 'Erreur lors de la révocation du reçu.',
      creatorLoggedOut: 'Session créateur fermée.',
      copiedPrefix: 'Copié : ',
      postcardSaved: 'Carte d’aura téléchargée ! Prête à partager sur WhatsApp ou Instagram.',
      postcardError: 'Impossible de créer la carte d’aura.',
      frequencyError: 'Impossible de lire le son harmonique sur ce navigateur.',
      selectPhotoFirst: 'Choisissez une photo dans votre galerie ou prenez-en une avec la caméra avant de lancer l’analyse.',
    },
  },
};
