/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera, Upload, History, BookOpen, RefreshCw,
  Shield, Sun, Moon, Volume2, CheckCircle, Trash2,
  Compass, Square, Download, FileText, Coffee, Users, ExternalLink, AlertCircle, X,
  Lock, Unlock, KeyRound, Copy, Plus, Ban, Award, Globe,
  Share2, Music, ChevronDown, ChevronUp, Eye, RotateCcw,
  Sparkles, Sliders, Activity
} from 'lucide-react';
import {
  BrandPrismEmblem,
  PersonColorIllustration,
  AnimalColorIllustration,
  RelicColorIllustration,
  ScanWaveIcon,
} from './components/AuraIcons';
import { generateAuraResonanceWav, AuraAmbientPlayer } from './utils/audioExport';
import { generateShareableAuraCardBlob } from './utils/shareCard';
import { TRANSLATIONS, LANGUAGE_OPTIONS, type AppLang } from './i18n/translations';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, ADMIN_EMAIL } from './firebase';
import {
  detectClientCountry,
  subscribeGlobalSiteStats,
  fetchGlobalSiteStats,
  recordVisitInFirestore,
  recordTestHitInFirestore,
  calibrateSiteStatsInFirestore,
  recordConsultationInFirestore,
  fetchAdminLogsFromFirestore,
  isVerifiedFirebaseAdmin,
  type SiteStatsData,
} from './utils/firestoreStats';

const FLAG_BY_COUNTRY: Record<string, string> = {
  Argentina: '🇦🇷',
  España: '🇪🇸',
  México: '🇲🇽',
  'Estados Unidos': '🇺🇸',
  Colombia: '🇨🇴',
  Chile: '🇨🇱',
  Uruguay: '🇺🇾',
  Perú: '🇵🇪',
  Brasil: '🇧🇷',
  Francia: '🇫🇷',
  Italia: '🇮🇹',
  Alemania: '🇩🇪',
  'Reino Unido': '🇬🇧',
  Venezuela: '🇻🇪',
  Ecuador: '🇪🇨',
  Bolivia: '🇧🇴',
  Paraguay: '🇵🇾',
  Canadá: '🇨🇦',
  Internacional: '🌐',
};

const getCountryFlag = (name: string): string => {
  return FLAG_BY_COUNTRY[name] || '🌐';
};

interface AuraLayer {
  name: string;
  description: string;
}

interface AuraResult {
  id: string;
  timestamp: string;
  targetType: 'persona' | 'animal' | 'reliquia';
  subjectName: string;
  imageUrl: string;
  primaryColor: string;
  primaryColorHex: string;
  secondaryColor: string;
  secondaryColorHex: string;
  auraShape: string;
  vibrationLevel: string;
  chakraDominant: string;
  element: string;
  personalitySummary: string;
  layers: AuraLayer[];
  interpretation: string;
  recommendations: string[];
  intention?: string;
}


function pickNeutralMaleVoiceForLang(voices: SpeechSynthesisVoice[], lang: AppLang): SpeechSynthesisVoice | undefined {
  const maleHints = [
    'male', 'hombre', 'jorge', 'raul', 'raúl', 'pablo', 'carlos', 'diego', 'alvaro', 'álvaro',
    'tomas', 'tomás', 'andres', 'andrés', 'sebastian', 'sebastián', 'rodrigo', 'mateo', 'alonso',
    'emilio', 'gerardo', 'salomon', 'salomón', 'gonzalo', 'luis', 'miguel', 'daniel', 'juan',
    'ernesto', 'enrique', 'fernando', 'gabriel', 'ricardo', 'ramiro', 'oscar', 'óscar',
    'david', 'james', 'george', 'mark', 'william', 'paul', 'thomas', 'arthur', 'henri', 'pierre', 'tiago', 'felipe'
  ];
  const femaleHints = [
    'female', 'mujer', 'dalia', 'paulina', 'paloma', 'sabina', 'sofia', 'sofía', 'camila',
    'valentina', 'ximena', 'elena', 'maria', 'maría', 'carmen', 'luciana', 'andrea', 'salome',
    'salomé', 'tania', 'larissa', 'monica', 'mónica', 'helena', 'laura', 'lucia', 'lucía', 'paola',
    'samantha', 'victoria', 'karen', 'zira', 'amelie', 'amélie', 'celine', 'céline'
  ];

  const isMale = (v: SpeechSynthesisVoice) => maleHints.some((h) => v.name.toLowerCase().includes(h));
  const isFemale = (v: SpeechSynthesisVoice) => femaleHints.some((h) => v.name.toLowerCase().includes(h));

  if (lang === 'es') {
    const neutralLangs = ['es-mx', 'es-419', 'es-us', 'es-co', 'es-ar', 'es-cl', 'es-pe', 'es-uy', 'es-ve'];
    const spainHints = ['es-es', 'spain', 'españa', 'castilian'];
    const spanishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
    const nonCastilianVoices = spanishVoices.filter(
      (v) => !spainHints.some((h) => v.lang.toLowerCase().includes(h) || v.name.toLowerCase().includes(h))
    );
    const pool = nonCastilianVoices.length > 0 ? nonCastilianVoices : spanishVoices;
    const isNeutral = (v: SpeechSynthesisVoice) => neutralLangs.some((l) => v.lang.toLowerCase().startsWith(l));

    return (
      pool.find((v) => isNeutral(v) && isMale(v)) ||
      pool.find((v) => isMale(v)) ||
      pool.find((v) => isNeutral(v) && !isFemale(v)) ||
      pool.find((v) => isNeutral(v)) ||
      pool.find((v) => !isFemale(v)) ||
      pool[0]
    );
  }

  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  return langVoices.find((v) => isMale(v)) || langVoices.find((v) => !isFemale(v)) || langVoices[0];
}

export default function App() {
  const [lang, setLang] = useState<AppLang>(() => {
    try {
      const saved = localStorage.getItem('auravision_lang');
      if (saved === 'es' || saved === 'en' || saved === 'pt' || saved === 'fr') return saved;
      const browserLang = (navigator.language || 'es').slice(0, 2).toLowerCase();
      if (browserLang === 'en' || browserLang === 'pt' || browserLang === 'fr') return browserLang;
    } catch {
      // Ignore storage error
    }
    return 'es';
  });
  const t = TRANSLATIONS[lang];

  const [activeTab, setActiveTab] = useState<'scanner' | 'history' | 'guide' | 'compatibility'>('scanner');
  const [darkMode, setDarkMode] = useState(true);
  const [targetType, setTargetType] = useState<'persona' | 'animal' | 'reliquia'>('persona');
  const [subjectName, setSubjectName] = useState('');
  const [inputMode, setInputMode] = useState<'camera' | 'upload'>('upload');

  // Visitor Counter state (excluding creator)
  const [visitorCount, setVisitorCount] = useState<number>(0);
  const hasRegisteredVisitRef = useRef(false);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [firestoreStats, setFirestoreStats] = useState<SiteStatsData | null>(null);
  const [isCreator, setIsCreator] = useState<boolean>(() => {
    try {
      return localStorage.getItem('auravision_is_creator') === 'true';
    } catch {
      return false;
    }
  });

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Selected image for analysis
  const [selectedImage, setSelectedImage] = useState<string>('');

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [currentResult, setCurrentResult] = useState<AuraResult | null>(null);
  const [isExportingAudio, setIsExportingAudio] = useState(false);
  const [isPlayingFrequency, setIsPlayingFrequency] = useState(false);
  const ambientPlayerRef = useRef<AuraAmbientPlayer | null>(null);
  const [isGeneratingPostcard, setIsGeneratingPostcard] = useState(false);
  const [layersExpanded, setLayersExpanded] = useState(false);
  const [showAuraOverlay, setShowAuraOverlay] = useState(true);

  // Audio voice narration state (Server Charon Male TTS + Web Speech fallback, per language)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const hasSpokenWelcomeRef = useRef(false);
  const isAttemptingWelcomeRef = useRef(false);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const welcomeAudioUrlsRef = useRef<Partial<Record<AppLang, string>>>({});
  const welcomeFetchRefs = useRef<Partial<Record<AppLang, Promise<string | null>>>>({});

  // Toast / inline confirmation & Cafecito panel state (no window.alert/confirm)
  const [toast, setToast] = useState<{ message: string; type: 'info' | 'error' } | null>(null);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [showCafecitoPanel, setShowCafecitoPanel] = useState(false);

  // History state
  const [history, setHistory] = useState<AuraResult[]>(() => {
    try {
      const saved = localStorage.getItem('auravision_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Compatibility state
  const [compatMode, setCompatMode] = useState<'colors' | 'saved'>('colors');
  const [compatColor1, setCompatColor1] = useState('#7c3aed');
  const [compatColor2, setCompatColor2] = useState('#059669');
  const [compatScanId1, setCompatScanId1] = useState<string>('');
  const [compatScanId2, setCompatScanId2] = useState<string>('');

  // Freemium & Pro Unlock state
  const [freeScansUsed, setFreeScansUsed] = useState<number>(0);
  const [freeScansLimit, setFreeScansLimit] = useState<number>(2);
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [creatorToken, setCreatorToken] = useState<string>(() => {
    try {
      return localStorage.getItem('auravision_creator_token') || '';
    } catch {
      return '';
    }
  });
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockTab, setUnlockTab] = useState<'receipt' | 'code'>('receipt');
  const [claimMethod, setClaimMethod] = useState<'mercadopago' | 'paypal'>('mercadopago');
  const [claimReference, setClaimReference] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [activationCodeInput, setActivationCodeInput] = useState('');
  const [isSubmittingUnlock, setIsSubmittingUnlock] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);

  // Creator Admin modal state
  const [showCreatorModal, setShowCreatorModal] = useState(false);
  const [creatorPinInput, setCreatorPinInput] = useState('');
  const [creatorError, setCreatorError] = useState<string | null>(null);
  const [isCreatorBusy, setIsCreatorBusy] = useState(false);
  const [creatorSubTab, setCreatorSubTab] = useState<'visits' | 'consultations' | 'codes'>('visits');
  const [creatorDashboard, setCreatorDashboard] = useState<{
    masterCodes?: { creatorPin: string; paypalUnlock: string };
    activationCodes: Array<{ code: string; createdAt: string; multiUse: boolean; usedBy?: string; usedAt?: string }>;
    paymentClaims: Array<{
      id: string;
      visitorId: string;
      method: 'mercadopago' | 'paypal';
      reference: string;
      email: string;
      createdAt: string;
      status: 'active' | 'revoked';
    }>;
    visitorStats?: {
      totalVisits: number;
      uniqueVisitors?: number;
      countriesCount: Record<string, number>;
      consultationsLog: Array<{
        id: string;
        timestamp: string;
        subjectName: string;
        targetType: string;
        primaryColor: string;
        vibrationLevel: string;
        country: string;
        lang: string;
      }>;
      recentVisits?: Array<{
        id: string;
        timestamp: string;
        country: string;
        isNewVisitor: boolean;
      }>;
    };
    stats: { unlockedCount: number; totalClaims: number };
  } | null>(null);

  const [excludeCreatorVisits, setExcludeCreatorVisits] = useState<boolean>(() => {
    try {
      const explicit = localStorage.getItem('auravision_exclude_creator_visit');
      if (explicit === 'false') return false;
      if (explicit === 'true') return true;
      return (
        localStorage.getItem('auravision_is_creator') === 'true' ||
        Boolean(localStorage.getItem('auravision_creator_token'))
      );
    } catch {
      return false;
    }
  });
  const [showCalibrateModal, setShowCalibrateModal] = useState(false);
  const [calibrateValue, setCalibrateValue] = useState('');

  useEffect(() => {
    if (!showCafecitoPanel && !showUnlockModal && !showCreatorModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCafecitoPanel(false);
        setShowUnlockModal(false);
        setShowCreatorModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCafecitoPanel, showUnlockModal, showCreatorModal]);

  const hasFullAccess = isUnlocked || Boolean(creatorToken);
  const freeScansRemaining = Math.max(0, freeScansLimit - freeScansUsed);

  const getOrCreateVisitorId = useCallback(() => {
    try {
      let visitorId = localStorage.getItem('auravision_visitor_id');
      if (!visitorId) {
        visitorId = 'v-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
        localStorage.setItem('auravision_visitor_id', visitorId);
      }
      return visitorId;
    } catch {
      return 'v-session-' + Date.now().toString(36);
    }
  }, []);

  const getOrCreateSessionId = useCallback(() => {
    try {
      let sessionId = sessionStorage.getItem('auravision_session_id');
      if (!sessionId) {
        sessionId = 's-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
        sessionStorage.setItem('auravision_session_id', sessionId);
      }
      return sessionId;
    } catch {
      return 's-' + Date.now().toString(36);
    }
  }, []);

  const showToast = useCallback((message: string, type: 'info' | 'error' = 'info') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Sync document language and title
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    try {
      localStorage.setItem('auravision_lang', lang);
    } catch {
      // Ignore storage error
    }
  }, [lang, t.pageTitle]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('auravision_history', JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  // Real Visitor Counter & Pro Status via server API
  const refreshProStatus = useCallback(
    async (tokenOverride?: string) => {
      try {
        const visitorId = getOrCreateVisitorId();
        const activeToken = tokenOverride ?? creatorToken;
        const res = await fetch(`/api/pro/status?visitorId=${encodeURIComponent(visitorId)}`, {
          headers: activeToken ? { 'x-creator-token': activeToken } : undefined,
        });
        if (res.ok) {
          const data = await res.json();
          setFreeScansUsed(Number(data.freeScansUsed) || 0);
          setFreeScansLimit(Number(data.freeScansLimit) || 2);
          setIsUnlocked(Boolean(data.isUnlocked));
          if (activeToken && !data.isCreatorSessionValid) {
            setCreatorToken('');
            try {
              localStorage.removeItem('auravision_creator_token');
            } catch {
              // Ignore storage error
            }
          }
        }
      } catch {
        // Silent network fallback
      }
    },
    [creatorToken, getOrCreateVisitorId]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setFirebaseAuthReady(true);
      if (user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        try {
          if (localStorage.getItem('auravision_exclude_creator_visit') !== 'false') {
            localStorage.setItem('auravision_exclude_creator_visit', 'true');
            setExcludeCreatorVisits(true);
          }
        } catch {
          // Ignore storage error
        }
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!firebaseAuthReady) return;
    let active = true;

    // Live real-time Firestore subscription for global visitor counter
    let unsubscribeStats: (() => void) | null = null;
    try {
      unsubscribeStats = subscribeGlobalSiteStats((stats) => {
        if (!active) return;
        setFirestoreStats(stats);
        setVisitorCount(stats.totalVisits);
      });
    } catch {
      // Fallback to API polling if Firestore listener fails
    }

    const fetchLatestVisitorCount = async () => {
      try {
        const cloudStats = await fetchGlobalSiteStats().catch(() => null);
        if (cloudStats && active) {
          setFirestoreStats(cloudStats);
          setVisitorCount(cloudStats.totalVisits);
          return;
        }
        const res = await fetch('/api/visitors', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data && typeof data.totalVisits === 'number') {
          setVisitorCount(data.totalVisits);
        }
      } catch {
        // Silent network fallback
      }
    };

    const registerVisit = async () => {
      if (hasRegisteredVisitRef.current) {
        return;
      }
      hasRegisteredVisitRef.current = true;

      try {
        const visitorId = getOrCreateVisitorId();
        const sessionId = getOrCreateSessionId();
        const explicitExclude = localStorage.getItem('auravision_exclude_creator_visit');
        const isCreatorDevice =
          localStorage.getItem('auravision_is_creator') === 'true' ||
          Boolean(localStorage.getItem('auravision_creator_token')) ||
          isVerifiedFirebaseAdmin();
        const shouldExclude = explicitExclude === 'true' || (explicitExclude !== 'false' && isCreatorDevice);

        if (shouldExclude && !excludeCreatorVisits) {
          setExcludeCreatorVisits(true);
        }

        const now = Date.now();
        let lastRecordedTs = 0;
        try {
          lastRecordedTs = Number(sessionStorage.getItem('auravision_last_visit_ts') || '0');
        } catch {
          // Ignore storage error
        }
        const withinCooldown = now - lastRecordedTs < 60 * 1000;
        const isNewVisitor = !localStorage.getItem('auravision_visitor_counted');

        let timezone = 'UTC';
        try {
          timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        } catch {
          // fallback
        }

        // Sync with Express server (keeps local fallback + returns baseline stats)
        let baselineTotal = 12;
        let baselineUnique = 3;
        let baselineCountries: Record<string, number> = {};
        try {
          const res = await fetch('/api/visitors/hit', {
            method: 'POST',
            cache: 'no-store',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              visitorId,
              sessionId,
              excludeVisit: shouldExclude || withinCooldown,
              timezone,
              lang,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (typeof data.totalVisits === 'number') {
              baselineTotal = data.totalVisits;
              if (active) setVisitorCount((prev) => Math.max(prev, data.totalVisits));
            }
            if (typeof data.uniqueVisitors === 'number') {
              baselineUnique = data.uniqueVisitors;
            }
            if (data.countriesCount && typeof data.countriesCount === 'object') {
              baselineCountries = data.countriesCount;
            }
          }
        } catch {
          // Proceed with Firestore
        }

        // Persist permanently in Firebase Firestore
        const detectedCountry = detectClientCountry(lang);
        const cloudResult = await recordVisitInFirestore({
          excludeVisit: shouldExclude || withinCooldown,
          isNewVisitor,
          country: detectedCountry,
          baselineTotalVisits: baselineTotal,
          baselineUniqueVisitors: baselineUnique,
          baselineCountries,
        }).catch(() => null);

        if (!shouldExclude && !withinCooldown) {
          try {
            sessionStorage.setItem('auravision_last_visit_ts', String(now));
            localStorage.setItem('auravision_visitor_counted', '1');
          } catch {
            // Ignore storage error
          }
        }

        if (cloudResult && active) {
          setFirestoreStats(cloudResult);
          setVisitorCount(cloudResult.totalVisits);
        }
      } catch {
        await fetchLatestVisitorCount();
      }
    };

    void registerVisit();
    void refreshProStatus();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchLatestVisitorCount();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      active = false;
      if (unsubscribeStats) unsubscribeStats();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [firebaseAuthReady, getOrCreateVisitorId, getOrCreateSessionId, refreshProStatus, lang, excludeCreatorVisits]);

  const stopAnyVoicePlayback = useCallback(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.currentTime = 0;
      activeAudioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
  }, []);

  const preloadWelcomeVoice = useCallback((targetLang: AppLang = lang): Promise<string | null> => {
    const cachedUrl = welcomeAudioUrlsRef.current[targetLang];
    if (cachedUrl) {
      return Promise.resolve(cachedUrl);
    }
    const pendingReq = welcomeFetchRefs.current[targetLang];
    if (pendingReq) {
      return pendingReq;
    }
    const req = fetch(`/api/tts/welcome?lang=${encodeURIComponent(targetLang)}`)
      .then(async (res) => {
        if (!res.ok) return null;
        const blob = await res.blob();
        if (!blob || blob.size < 100) return null;
        const url = URL.createObjectURL(blob);
        welcomeAudioUrlsRef.current[targetLang] = url;
        return url;
      })
      .catch(() => null);
    welcomeFetchRefs.current[targetLang] = req;
    return req;
  }, [lang]);

  const fallbackSpeechWelcome = useCallback((targetLang: AppLang = lang) => {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) return;

    const pack = TRANSLATIONS[targetLang];
    const utterance = new SpeechSynthesisUtterance(pack.welcomeSpeechText);
    utterance.lang = pack.speechLocale;
    utterance.rate = 0.82;
    utterance.pitch = 0.76;
    utterance.volume = 0.95;

    const voices = synth.getVoices();
    const chosen = pickNeutralMaleVoiceForLang(voices, targetLang);
    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => {
      hasSpokenWelcomeRef.current = true;
    };

    try {
      synth.speak(utterance);
    } catch {
      // Autoplay may be deferred until interaction
    }
  }, [lang]);

  // Speak solemn, unhurried male welcome automatically on mount (or first gesture if browser blocks autoplay)
  const speakWelcome = useCallback(async (targetLang: AppLang = lang) => {
    if (hasSpokenWelcomeRef.current || isAttemptingWelcomeRef.current) return;
    isAttemptingWelcomeRef.current = true;
    try {
      const audioUrl = await preloadWelcomeVoice(targetLang);
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.volume = 0.95;
        activeAudioRef.current = audio;
        audio.onended = () => {
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
        };
        try {
          await audio.play();
          hasSpokenWelcomeRef.current = true;
          return;
        } catch {
          // Browser blocked autoplay before user gesture; keep hasSpokenWelcomeRef false so first tap plays it
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
          return;
        }
      }
      fallbackSpeechWelcome(targetLang);
    } finally {
      isAttemptingWelcomeRef.current = false;
    }
  }, [lang, preloadWelcomeVoice, fallbackSpeechWelcome]);

  useEffect(() => {
    preloadWelcomeVoice(lang);
    speakWelcome(lang);

    const handleFirstGesture = () => {
      if (!hasSpokenWelcomeRef.current) {
        speakWelcome(lang);
      } else {
        window.removeEventListener('pointerdown', handleFirstGesture);
        window.removeEventListener('keydown', handleFirstGesture);
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [lang, preloadWelcomeVoice, speakWelcome]);

  const handleLanguageChange = (newLang: AppLang) => {
    stopAnyVoicePlayback();
    setLang(newLang);
    preloadWelcomeVoice(newLang);
  };

  const triggerManualWelcome = () => {
    stopAnyVoicePlayback();
    hasSpokenWelcomeRef.current = false;
    isAttemptingWelcomeRef.current = false;
    speakWelcome(lang);
  };

  useEffect(() => {
    if (history.length > 0) {
      if (!compatScanId1 || !history.some((h) => h.id === compatScanId1)) {
        setCompatScanId1(history[0].id);
      }
      const fallbackSecond = history[1]?.id || history[0].id;
      if (!compatScanId2 || !history.some((h) => h.id === compatScanId2)) {
        setCompatScanId2(fallbackSecond);
      }
    }
  }, [history, compatScanId1, compatScanId2]);

  useEffect(() => {
    setLayersExpanded(false);
    setShowAuraOverlay(true);
    setIsPlayingFrequency(false);
    ambientPlayerRef.current?.stop();
    return () => {
      stopAnyVoicePlayback();
      ambientPlayerRef.current?.stop();
    };
  }, [currentResult, stopAnyVoicePlayback]);

  const handleSpeakInterpretation = async () => {
    if (!currentResult) return;

    if (isPlayingAudio) {
      stopAnyVoicePlayback();
      return;
    }

    stopAnyVoicePlayback();
    const textToSpeak = `${t.results.speechIntroPrefix} ${currentResult.subjectName}... ${t.results.speechPrimaryPrefix} ${currentResult.primaryColor}... ${t.results.speechSummaryPrefix} ${currentResult.personalitySummary}... ${t.results.speechDeepPrefix} ${currentResult.interpretation}`;
    setIsPlayingAudio(true);

    try {
      const res = await fetch('/api/tts/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSpeak, lang }),
      });

      if (res.ok) {
        const blob = await res.blob();
        if (blob && blob.size > 100) {
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          activeAudioRef.current = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            if (activeAudioRef.current === audio) activeAudioRef.current = null;
            setIsPlayingAudio(false);
          };
          audio.onerror = () => {
            URL.revokeObjectURL(url);
            if (activeAudioRef.current === audio) activeAudioRef.current = null;
            setIsPlayingAudio(false);
          };
          await audio.play();
          return;
        }
      }
    } catch {
      // Fall through to local speechSynthesis fallback
    }

    if (!('speechSynthesis' in window)) {
      setIsPlayingAudio(false);
      showToast(t.toasts.voiceUnavailable, 'error');
      return;
    }

    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = t.speechLocale;
    utterance.rate = 0.84;
    utterance.pitch = 0.78;

    const chosen = pickNeutralMaleVoiceForLang(synth.getVoices(), lang);
    if (chosen) utterance.voice = chosen;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    synth.cancel();
    synth.speak(utterance);
  };

  const openUnlockFlow = () => {
    setUnlockError(null);
    setShowUnlockModal(true);
  };

  const handleExportPDF = () => {
    if (!hasFullAccess) {
      openUnlockFlow();
      return;
    }
    window.print();
  };

  const handleToggleFrequency = () => {
    if (!currentResult) return;
    if (!ambientPlayerRef.current) {
      ambientPlayerRef.current = new AuraAmbientPlayer();
    }
    if (isPlayingFrequency) {
      ambientPlayerRef.current.stop();
      setIsPlayingFrequency(false);
      return;
    }
    const started = ambientPlayerRef.current.start(currentResult.primaryColorHex || '#7c3aed');
    if (!started) {
      showToast(t.toasts.frequencyError, 'error');
      return;
    }
    setIsPlayingFrequency(true);
  };

  const handleSharePostcard = async () => {
    if (!currentResult || isGeneratingPostcard) return;
    setIsGeneratingPostcard(true);
    try {
      const blob = await generateShareableAuraCardBlob({
        appName: t.appName,
        subjectName: currentResult.subjectName,
        imageUrl: currentResult.imageUrl,
        primaryColor: currentResult.primaryColor,
        primaryColorHex: currentResult.primaryColorHex || '#7c3aed',
        secondaryColor: currentResult.secondaryColor,
        secondaryColorHex: currentResult.secondaryColorHex || '#4f46e5',
        vibrationLevel: currentResult.vibrationLevel,
        chakraDominant: currentResult.chakraDominant,
        personalitySummary: currentResult.personalitySummary,
        vibrationLabel: t.results.vibration,
        primaryLabel: t.results.primaryColor,
        secondaryLabel: t.results.secondaryColor,
      });
      const fileName = `aura_${currentResult.subjectName.replace(/\s+/g, '_')}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });
      if (
        typeof navigator !== 'undefined' &&
        'share' in navigator &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: `${t.appName} — ${currentResult.subjectName}`,
            text: currentResult.personalitySummary,
          });
          return;
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === 'AbortError') {
            return;
          }
        }
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      showToast(t.toasts.postcardSaved);
    } catch {
      showToast(t.toasts.postcardError, 'error');
    } finally {
      setIsGeneratingPostcard(false);
    }
  };

  const handleExportAudioFile = async () => {
    if (!hasFullAccess) {
      openUnlockFlow();
      return;
    }
    if (!currentResult || isExportingAudio) return;
    setIsExportingAudio(true);
    try {
      const wavBlob = await generateAuraResonanceWav(currentResult.primaryColorHex || '#7c3aed');
      const url = URL.createObjectURL(wavBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `aura_${currentResult.subjectName.replace(/\s+/g, '_')}_frecuencia.wav`;
      link.click();
      URL.revokeObjectURL(url);
      showToast(t.toasts.audioExported);
    } catch {
      showToast(t.toasts.audioExportError, 'error');
    } finally {
      setIsExportingAudio(false);
    }
  };

  const handleVerifyActivationCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (!activationCodeInput.trim()) {
      setUnlockError(t.toasts.codeRequired);
      return;
    }
    setIsSubmittingUnlock(true);
    try {
      const visitorId = getOrCreateVisitorId();
      const res = await fetch('/api/pro/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId, code: activationCodeInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setUnlockError(data.error || t.toasts.codeError);
        return;
      }
      setIsUnlocked(true);
      setActivationCodeInput('');
      setShowUnlockModal(false);
      showToast(t.toasts.unlockedSuccess);
    } catch {
      setUnlockError(t.toasts.codeError);
    } finally {
      setIsSubmittingUnlock(false);
    }
  };

  const handleSubmitPaymentClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (claimReference.trim().length < 6) {
      setUnlockError(t.toasts.refTooShort);
      return;
    }
    setIsSubmittingUnlock(true);
    try {
      const visitorId = getOrCreateVisitorId();
      const res = await fetch('/api/pro/submit-claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId,
          method: claimMethod,
          reference: claimReference,
          email: claimEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setUnlockError(data.error || t.toasts.claimError);
        return;
      }
      setIsUnlocked(true);
      setClaimReference('');
      setClaimEmail('');
      setShowUnlockModal(false);
      showToast(t.toasts.claimSuccess);
    } catch {
      setUnlockError(t.toasts.claimError);
    } finally {
      setIsSubmittingUnlock(false);
    }
  };

  const loadCreatorDashboard = useCallback(
    async (tokenToUse: string) => {
      if (!tokenToUse) return;
      try {
        const [res, cloudStats, adminLogs] = await Promise.all([
          fetch('/api/creator/dashboard', {
            cache: 'no-store',
            headers: { 'x-creator-token': tokenToUse },
          }),
          fetchGlobalSiteStats().catch(() => null),
          fetchAdminLogsFromFirestore().catch(() => null),
        ]);

        if (res.ok) {
          const data = await res.json();
          const serverStats = data.visitorStats || {
            totalVisits: visitorCount,
            uniqueVisitors: 1,
            countriesCount: {},
            consultationsLog: [],
            recentVisits: [],
          };

          const mergedTotal = cloudStats ? cloudStats.totalVisits : serverStats.totalVisits;
          const mergedUnique = cloudStats ? cloudStats.uniqueVisitors : serverStats.uniqueVisitors;
          const mergedCountries =
            cloudStats && Object.keys(cloudStats.countriesCount || {}).length > 0
              ? cloudStats.countriesCount
              : serverStats.countriesCount;
          const mergedRecentVisits =
            adminLogs && adminLogs.recentVisits.length > 0
              ? adminLogs.recentVisits
              : serverStats.recentVisits || [];
          const mergedConsultations =
            adminLogs && adminLogs.consultationsLog.length > 0
              ? adminLogs.consultationsLog
              : serverStats.consultationsLog || [];

          setCreatorDashboard({
            masterCodes: data.masterCodes,
            activationCodes: data.activationCodes || [],
            paymentClaims: data.paymentClaims || [],
            visitorStats: {
              totalVisits: mergedTotal,
              uniqueVisitors: mergedUnique,
              countriesCount: mergedCountries,
              consultationsLog: mergedConsultations,
              recentVisits: mergedRecentVisits,
            },
            stats: data.stats || { unlockedCount: 0, totalClaims: 0 },
          });
          if (typeof mergedTotal === 'number') {
            setVisitorCount(mergedTotal);
          }
        }
      } catch {
        // Ignore network error
      }
    },
    [visitorCount]
  );

  const openCreatorPanel = () => {
    setCreatorError(null);
    setShowCreatorModal(true);
    if (creatorToken) {
      void loadCreatorDashboard(creatorToken);
    }
  };

  const handleCreatorGoogleSync = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        showToast(`Inicia sesión con la cuenta del creador (${ADMIN_EMAIL}).`, 'error');
        return;
      }
      if (localStorage.getItem('auravision_exclude_creator_visit') !== 'false') {
        setExcludeCreatorVisits(true);
        localStorage.setItem('auravision_exclude_creator_visit', 'true');
      }
      if (creatorToken) {
        await loadCreatorDashboard(creatorToken);
      }
      showToast('Sincronización en la nube con Firebase activada.');
    } catch {
      showToast('No se pudo conectar con Google.', 'error');
    }
  };

  const handleTestHit = async () => {
    try {
      let timezone = 'UTC';
      try {
        timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      } catch {}
      const clientCountry = detectClientCountry(lang);
      const [res, cloudStats] = await Promise.all([
        fetch('/api/visitors/test-hit', {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ timezone, lang }),
        }),
        recordTestHitInFirestore(clientCountry).catch(() => null),
      ]);

      const data = res.ok ? await res.json() : null;
      const nextTotal = cloudStats?.totalVisits ?? data?.totalVisits ?? visitorCount + 1;
      const nextUnique = cloudStats?.uniqueVisitors ?? data?.uniqueVisitors ?? 1;
      const nextCountries = cloudStats?.countriesCount ?? data?.countriesCount ?? {};

      setVisitorCount(nextTotal);
      if (creatorDashboard) {
        setCreatorDashboard({
          ...creatorDashboard,
          visitorStats: {
            ...creatorDashboard.visitorStats,
            totalVisits: nextTotal,
            uniqueVisitors: nextUnique,
            countriesCount: nextCountries,
            recentVisits: data?.recentVisits || creatorDashboard.visitorStats?.recentVisits || [],
            consultationsLog: creatorDashboard.visitorStats?.consultationsLog || [],
          },
        });
      }
      if (creatorToken) {
        void loadCreatorDashboard(creatorToken);
      }
      showToast('¡Visita de prueba registrada en Firebase! (+1)');
    } catch {
      showToast('No se pudo registrar la visita de prueba', 'error');
    }
  };

  const handleCalibrateCounter = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(calibrateValue, 10);
    if (!val || val < 1) {
      showToast('Ingresa un número de visitas válido mayor a 0', 'error');
      return;
    }
    if (!creatorToken) return;
    try {
      const res = await fetch('/api/creator/calibrate-counter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-creator-token': creatorToken,
        },
        body: JSON.stringify({ newCount: val }),
      });

      let cloudUpdated = false;
      if (isVerifiedFirebaseAdmin()) {
        await calibrateSiteStatsInFirestore(val);
        cloudUpdated = true;
      }

      if (res.ok || cloudUpdated) {
        const data = res.ok ? await res.json() : { totalVisits: val };
        const finalCount = cloudUpdated ? val : data.totalVisits;
        setVisitorCount(finalCount);
        if (creatorDashboard?.visitorStats) {
          setCreatorDashboard({
            ...creatorDashboard,
            visitorStats: {
              ...creatorDashboard.visitorStats,
              totalVisits: finalCount,
            },
          });
        }
        setShowCalibrateModal(false);
        setCalibrateValue('');
        if (cloudUpdated) {
          showToast(`Contador calibrado permanentemente en la nube a ${finalCount} visitas.`);
        } else {
          showToast(`Contador calibrado a ${finalCount} visitas. Conecta Google arriba para fijarlo en la nube.`);
        }
      }
    } catch {
      showToast('No se pudo calibrar el contador', 'error');
    }
  };

  const handleCreatorPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatorError(null);
    if (creatorPinInput.trim().length < 4) {
      setCreatorError(t.toasts.pinTooShort);
      return;
    }
    setIsCreatorBusy(true);
    try {
      const res = await fetch('/api/creator/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: creatorPinInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.creatorToken) {
        setCreatorError(data.error || t.toasts.pinTooShort);
        return;
      }
      setCreatorToken(data.creatorToken);
      setIsCreator(true);
      setIsUnlocked(true);
      setCreatorPinInput('');
      try {
        localStorage.setItem('auravision_creator_token', data.creatorToken);
        localStorage.setItem('auravision_is_creator', 'true');
        if (localStorage.getItem('auravision_exclude_creator_visit') !== 'false') {
          localStorage.setItem('auravision_exclude_creator_visit', 'true');
          setExcludeCreatorVisits(true);
        }
      } catch {
        // Ignore storage error
      }
      await loadCreatorDashboard(data.creatorToken);
      showToast(t.toasts.creatorLoggedIn);
    } catch {
      setCreatorError(t.toasts.codeError);
    } finally {
      setIsCreatorBusy(false);
    }
  };

  const handleGenerateActivationCode = async (multiUse: boolean) => {
    if (!creatorToken) return;
    setIsCreatorBusy(true);
    try {
      const res = await fetch('/api/creator/generate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-creator-token': creatorToken,
        },
        body: JSON.stringify({ multiUse }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await loadCreatorDashboard(creatorToken);
        showToast(`${t.toasts.codeGeneratedPrefix}${data.record.code}`);
      }
    } catch {
      showToast(t.toasts.codeGenerateError, 'error');
    } finally {
      setIsCreatorBusy(false);
    }
  };

  const handleRevokeClaim = async (claimId: string) => {
    if (!creatorToken) return;
    setIsCreatorBusy(true);
    try {
      const res = await fetch('/api/creator/revoke-claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-creator-token': creatorToken,
        },
        body: JSON.stringify({ claimId }),
      });
      if (res.ok) {
        await loadCreatorDashboard(creatorToken);
        showToast(t.toasts.claimRevoked);
      }
    } catch {
      showToast(t.toasts.claimRevokeError, 'error');
    } finally {
      setIsCreatorBusy(false);
    }
  };

  const handleDeleteActivationCode = async (code: string) => {
    if (!creatorToken) return;
    setIsCreatorBusy(true);
    try {
      const res = await fetch('/api/creator/delete-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-creator-token': creatorToken,
        },
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        await loadCreatorDashboard(creatorToken);
        showToast('Código eliminado correctamente.');
      } else {
        showToast('No se pudo eliminar el código.', 'error');
      }
    } catch {
      showToast('Error al eliminar el código.', 'error');
    } finally {
      setIsCreatorBusy(false);
    }
  };

  const handleCreatorLogout = () => {
    setCreatorToken('');
    setIsCreator(false);
    setCreatorDashboard(null);
    try {
      localStorage.removeItem('auravision_creator_token');
      localStorage.removeItem('auravision_is_creator');
    } catch {
      // Ignore storage error
    }
    refreshProStatus('');
    setShowCreatorModal(false);
    showToast(t.toasts.creatorLoggedOut);
  };

  const startCamera = async () => {
    setInputMode('camera');
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      showToast(t.toasts.cameraError, 'error');
      setCameraActive(false);
      setInputMode('upload');
    }
  };

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const handleResetToStart = useCallback(
    (resetFields = true) => {
      stopAnyVoicePlayback();
      ambientPlayerRef.current?.stop();
      setIsPlayingFrequency(false);
      stopCamera();
      setActiveTab('scanner');
      setCurrentResult(null);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      if (resetFields) {
        setTargetType('persona');
        setSubjectName('');
        setInputMode('upload');
        setSelectedImage('');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [stopAnyVoicePlayback, stopCamera]
  );

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setSelectedImage(dataUrl);
        stopCamera();
        setInputMode('upload');
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setSelectedImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const handleSelectTargetType = (nextType: 'persona' | 'animal' | 'reliquia') => {
    setTargetType(nextType);
  };

  const handleAnalyzeAura = async () => {
    if (!hasFullAccess && freeScansUsed >= freeScansLimit) {
      openUnlockFlow();
      return;
    }

    if (!selectedImage) {
      showToast(t.toasts.selectPhotoFirst, 'error');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(15);

    const progressInterval = setInterval(() => {
      setAnalysisProgress((prev) => (prev < 85 ? prev + Math.floor(Math.random() * 14) + 5 : prev));
    }, 400);

    try {
      const visitorId = getOrCreateVisitorId();
      const defaultName =
        targetType === 'persona'
          ? t.results.typePerson
          : targetType === 'animal'
          ? t.results.typeAnimal
          : t.results.typeRelic;

      const response = await fetch('/api/analyze-aura', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(creatorToken ? { 'x-creator-token': creatorToken } : {}),
        },
        body: JSON.stringify({
          image: selectedImage,
          targetType,
          visitorId,
          lang,
          subjectName: subjectName.trim() || defaultName,
        }),
      });

      clearInterval(progressInterval);

      if (response.status === 402) {
        const paywallData = await response.json();
        setFreeScansUsed(Number(paywallData.freeScansUsed) || freeScansLimit);
        setIsAnalyzing(false);
        setAnalysisProgress(0);
        openUnlockFlow();
        return;
      }

      setAnalysisProgress(100);

      const resultData = await response.json();
      if (resultData.success && resultData.data) {
        if (typeof resultData.freeScansUsed === 'number') {
          setFreeScansUsed(resultData.freeScansUsed);
        }
        if (typeof resultData.isUnlocked === 'boolean') {
          setIsUnlocked(resultData.isUnlocked);
        }

        const localeForDate =
          lang === 'en' ? 'en-US' : lang === 'pt' ? 'pt-BR' : lang === 'fr' ? 'fr-FR' : 'es-ES';
        const newRecord: AuraResult = {
          id: 'aura-' + Date.now(),
          timestamp: new Date().toLocaleString(localeForDate, { dateStyle: 'medium', timeStyle: 'short' }),
          targetType,
          subjectName: subjectName.trim() || defaultName,
          imageUrl: selectedImage,
          ...resultData.data,
        };

        void recordConsultationInFirestore({
          subjectName: newRecord.subjectName,
          targetType,
          primaryColor: newRecord.primaryColor || 'Violeta',
          vibrationLevel: newRecord.vibrationLevel || '85%',
          country: detectClientCountry(lang),
          lang,
        }).catch(() => {});

        setTimeout(() => {
          setCurrentResult(newRecord);
          setHistory((prev) => [newRecord, ...prev]);
          setIsAnalyzing(false);
          setAnalysisProgress(0);
        }, 450);
      } else {
        throw new Error(resultData.error || 'Server error');
      }
    } catch (err: unknown) {
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      const msg = err instanceof Error ? err.message : '';
      showToast(t.toasts.scanErrorPrefix + msg, 'error');
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (currentResult?.id === id) {
      setCurrentResult(null);
    }
  };

  const toggleCreatorExclusion = () => {
    if (!creatorToken) {
      showToast(t.toasts.creatorPinRequired);
      openCreatorPanel();
      return;
    }
    const nextVal = !excludeCreatorVisits;
    setExcludeCreatorVisits(nextVal);
    try {
      localStorage.setItem('auravision_exclude_creator_visit', nextVal ? 'true' : 'false');
    } catch {
      // Ignore storage error
    }
    showToast(nextVal ? t.toasts.creatorExcluded : t.toasts.creatorIncluded);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 max-w-full overflow-x-hidden pb-20 lg:pb-0">
      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 text-xs font-medium backdrop-blur-md transition-all ${
            toast.type === 'error'
              ? 'bg-red-950/90 border-red-500/40 text-red-100'
              : 'bg-slate-900/95 border-purple-500/40 text-slate-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Bar Contract (3 zones) */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 sm:gap-6 px-3 sm:px-6 h-14 sm:h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleResetToStart(true);
          }}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 min-w-0"
        >
          <BrandPrismEmblem className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
          <span className="font-display text-lg sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {t.appName}
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            onClick={() => handleResetToStart(true)}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeTab === 'scanner'
                ? 'border-purple-500 text-purple-700 dark:text-purple-300 font-semibold'
                : 'border-transparent hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {t.nav.scanner}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeTab === 'history'
                ? 'border-purple-500 text-purple-700 dark:text-purple-300 font-semibold'
                : 'border-transparent hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {t.nav.history} ({history.length})
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeTab === 'guide'
                ? 'border-purple-500 text-purple-700 dark:text-purple-300 font-semibold'
                : 'border-transparent hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {t.nav.guide}
          </button>
          <button
            onClick={() => setActiveTab('compatibility')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeTab === 'compatibility'
                ? 'border-purple-500 text-purple-700 dark:text-purple-300 font-semibold'
                : 'border-transparent hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {t.nav.compatibility}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 min-h-[38px] sm:min-h-[40px] px-2 sm:px-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Globe className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <select
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value as AppLang)}
              aria-label={t.nav.languageLabel}
              title={t.nav.languageLabel}
              className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer w-[42px] sm:w-auto truncate text-slate-800 dark:text-slate-100"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  {opt.shortLabel} · {opt.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={triggerManualWelcome}
            className="min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={t.nav.listenWelcomeTitle}
            aria-label={t.nav.listenWelcomeTitle}
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={t.nav.toggleThemeTitle}
            aria-label={t.nav.toggleThemeTitle}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => handleResetToStart(true)}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white iridescent-bg rounded-xl hover:opacity-95 transition-opacity shadow-md shadow-purple-600/25 whitespace-nowrap shrink-0"
          >
            <ScanWaveIcon className="w-4 h-4" />
            {t.nav.scanCta}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
        {/* ================= TAB 1: SCANNER ================= */}
        {activeTab === 'scanner' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Vibrant Luminous Living Hero Cover */}
            {!currentResult && !isAnalyzing && (
              <section className="shimmer-border relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 dark:from-indigo-950/90 dark:via-purple-950/80 dark:to-slate-950 text-white p-6 sm:p-12 shadow-2xl">
                {/* Multi-layered luminous moving aura halos */}
                <div
                  aria-hidden="true"
                  className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-fuchsia-500/30 blur-3xl animate-aura pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-24 -right-12 w-80 h-80 rounded-full bg-emerald-400/25 blur-3xl animate-aura pointer-events-none"
                  style={{ animationDelay: '2.2s' }}
                />
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 sm:w-96 h-64 sm:h-96 rounded-full bg-amber-400/15 blur-3xl animate-pulse pointer-events-none"
                />

                {/* Orbital Light Rings */}
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[460px] h-[340px] sm:h-[460px] pointer-events-none opacity-35"
                >
                  <svg viewBox="0 0 200 200" className="w-full h-full animate-orbit">
                    <circle cx="100" cy="100" r="90" fill="none" stroke="#e879f9" strokeWidth="0.6" strokeDasharray="8 6" />
                    <circle cx="100" cy="10" r="2.2" fill="#fde047" />
                    <circle cx="190" cy="100" r="2" fill="#34d399" />
                  </svg>
                </div>
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] sm:w-[350px] h-[250px] sm:h-[350px] pointer-events-none opacity-30"
                >
                  <svg viewBox="0 0 200 200" className="w-full h-full animate-orbit-reverse">
                    <circle cx="100" cy="100" r="85" fill="none" stroke="#38bdf8" strokeWidth="0.7" strokeDasharray="3 5" />
                    <circle cx="15" cy="100" r="2" fill="#f472b6" />
                  </svg>
                </div>

                <div className="relative z-10 max-w-3xl mx-auto text-center space-y-4 sm:space-y-5">
                  <div className="flex justify-center">
                    <div className="animate-float p-2 rounded-full bg-white/5 border border-white/15 shadow-lg shadow-fuchsia-500/20">
                      <BrandPrismEmblem className="w-12 h-12 sm:w-16 sm:h-16" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm tracking-[0.2em] uppercase text-amber-200/90 font-medium">
                    {t.hero.eyebrow}
                  </p>

                  <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-balance">
                    <span className="iridescent-text">{t.hero.titleBefore}</span>
                    <em className="italic font-semibold text-amber-100">{t.hero.titleEmphasis}</em>
                  </h1>

                  <p className="text-sm sm:text-base text-slate-200/90 font-normal leading-relaxed max-w-xl mx-auto">
                    {t.hero.subtitle}
                  </p>
                </div>
              </section>
            )}

            {/* Results Display View */}
            {currentResult ? (
              <div className="space-y-6 sm:space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                      {t.results.readingPrefix} ·{' '}
                      {currentResult.targetType === 'reliquia'
                        ? t.results.typeRelic
                        : currentResult.targetType === 'animal'
                        ? t.results.typeAnimal
                        : t.results.typePerson}
                      {currentResult.intention ? ` · ${t.results.intentionBadgePrefix}: ${currentResult.intention}` : ''}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold mt-0.5 text-slate-900 dark:text-white">
                      {currentResult.subjectName}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 no-print">
                    <button
                      onClick={handleSpeakInterpretation}
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border flex items-center gap-2 transition-colors ${
                        isPlayingAudio
                          ? 'bg-purple-600 text-white border-purple-500'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isPlayingAudio ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />}
                      <span>{isPlayingAudio ? t.results.stopVoice : t.results.listenInterpretation}</span>
                    </button>

                    <button
                      onClick={handleToggleFrequency}
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-colors ${
                        isPlayingFrequency
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isPlayingFrequency ? <Square className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />}
                      <span>{isPlayingFrequency ? t.results.pauseFrequency : t.results.listenFrequency}</span>
                    </button>

                    <button
                      onClick={handleSharePostcard}
                      disabled={isGeneratingPostcard}
                      className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <Share2 className="w-3.5 h-3.5 text-fuchsia-500 dark:text-fuchsia-400" />
                      <span>{isGeneratingPostcard ? t.results.generatingPostcard : t.results.sharePostcard}</span>
                    </button>

                    <button
                      onClick={handleExportPDF}
                      className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                    >
                      {hasFullAccess ? (
                        <FileText className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-500" />
                      )}
                      {t.results.exportPdf}
                    </button>

                    <button
                      onClick={handleExportAudioFile}
                      disabled={isExportingAudio}
                      className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {hasFullAccess ? (
                        <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-500" />
                      )}
                      {isExportingAudio ? t.results.generatingAudio : t.results.exportAudio}
                    </button>

                    <button
                      onClick={() => handleResetToStart(true)}
                      className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl iridescent-bg text-white hover:opacity-95 transition-opacity flex items-center gap-1.5 shadow"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> {t.results.newScan}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
                  {/* Left: Image with Layered Realistic Kirlian Aura Projection */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="relative max-w-sm mx-auto w-full">
                      {/* Outer breathing aura halo radiating beyond the frame */}
                      {showAuraOverlay && (
                        <>
                          <div
                            aria-hidden="true"
                            className="absolute -inset-3 rounded-3xl blur-2xl opacity-65 animate-aura pointer-events-none"
                            style={{
                              background: `radial-gradient(circle at 35% 28%, ${currentResult.primaryColorHex}cc, transparent 62%), radial-gradient(circle at 72% 72%, ${currentResult.secondaryColorHex}aa, transparent 65%)`,
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="absolute -inset-1 rounded-2xl opacity-75 pointer-events-none"
                            style={{
                              boxShadow: `0 0 38px 2px ${currentResult.primaryColorHex}88, 0 0 70px 4px ${currentResult.secondaryColorHex}55`,
                            }}
                          />
                        </>
                      )}

                      <div
                        className="relative rounded-2xl overflow-hidden border shadow-2xl bg-slate-900 aspect-square flex items-center justify-center w-full"
                        style={{
                          borderColor: showAuraOverlay ? `${currentResult.primaryColorHex}99` : 'rgba(168,85,247,0.3)',
                        }}
                      >
                        <img
                          src={currentResult.imageUrl}
                          alt={currentResult.subjectName}
                          className={`w-full h-full object-cover transition-all duration-500 ${
                            showAuraOverlay ? 'brightness-[0.97] contrast-[1.04]' : ''
                          }`}
                          referrerPolicy="no-referrer"
                        />

                        {showAuraOverlay && (
                          <>
                            {/* Layer 1: Edge-hugging chromatic veil (clear center so subject remains sharp) */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none"
                              style={{
                                background: `radial-gradient(circle at 50% 46%, transparent 28%, ${currentResult.primaryColorHex}36 58%, ${currentResult.primaryColorHex}8a 86%, ${currentResult.secondaryColorHex}b8 100%)`,
                              }}
                            />

                            {/* Layer 2: Drifting luminous Kirlian crown & lateral plumes */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none animate-aura mix-blend-screen"
                              style={{
                                background: `
                                  radial-gradient(ellipse 80% 52% at 50% 10%, ${currentResult.primaryColorHex}cc 0%, transparent 72%),
                                  radial-gradient(ellipse 55% 75% at 8% 55%, ${currentResult.secondaryColorHex}aa 0%, transparent 72%),
                                  radial-gradient(ellipse 55% 75% at 92% 55%, ${currentResult.primaryColorHex}99 0%, transparent 72%)
                                `,
                              }}
                            />

                            {/* Layer 3: Inner chromatic rim glow */}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 pointer-events-none rounded-2xl"
                              style={{
                                boxShadow: `inset 0 0 42px ${currentResult.primaryColorHex}b5, inset 0 0 84px ${currentResult.secondaryColorHex}7a`,
                              }}
                            />
                          </>
                        )}

                        {/* Before/After Comparison Toggle */}
                        <button
                          type="button"
                          onClick={() => setShowAuraOverlay((prev) => !prev)}
                          className="no-print absolute top-3 left-3 px-2.5 py-1.5 rounded-xl bg-slate-950/75 hover:bg-slate-950/90 backdrop-blur-md border border-white/15 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors shadow"
                        >
                          <Eye className="w-3.5 h-3.5 text-purple-300" />
                          <span>{showAuraOverlay ? t.results.viewOriginal : t.results.viewWithAura}</span>
                        </button>

                        <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/10 flex items-center justify-between text-white">
                          <div>
                            <p className="text-[11px] text-slate-300">{t.results.vibration}</p>
                            <p
                              className={`text-base font-bold font-mono-num ${
                                (parseInt(currentResult.vibrationLevel, 10) || 0) < 58
                                  ? 'text-rose-400'
                                  : (parseInt(currentResult.vibrationLevel, 10) || 0) < 78
                                  ? 'text-amber-300'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {currentResult.vibrationLevel}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] text-slate-300">{t.results.energyCenter}</p>
                            <p className="text-xs font-semibold text-purple-200">{currentResult.chakraDominant}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto w-full">
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                        <span className="text-xs text-slate-500 dark:text-slate-400 block">{t.results.primaryColor}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="w-3.5 h-3.5 rounded-full shadow-sm shrink-0" style={{ backgroundColor: currentResult.primaryColorHex }} />
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{currentResult.primaryColor}</span>
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                        <span className="text-xs text-slate-500 dark:text-slate-400 block">{t.results.secondaryColor}</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="w-3.5 h-3.5 rounded-full shadow-sm shrink-0" style={{ backgroundColor: currentResult.secondaryColorHex }} />
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{currentResult.secondaryColor}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Detailed Interpretation */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="print-card p-5 sm:p-6 rounded-2xl border border-purple-200/80 dark:border-purple-500/25 bg-gradient-to-br from-purple-50/90 via-white to-amber-50/40 dark:from-slate-900/90 dark:via-indigo-950/50 dark:to-purple-950/35 space-y-4 shadow-sm">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-purple-800 dark:text-amber-200">
                        {t.results.summaryTitle}
                      </h3>
                      <p
                        className="font-interpretation text-sm sm:text-base text-indigo-950 dark:text-amber-100/95 font-medium italic leading-relaxed pl-3.5 border-l-2 text-justify"
                        style={{ borderColor: currentResult.primaryColorHex }}
                      >
                        "{currentResult.personalitySummary}"
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                        <div className="bg-white/80 dark:bg-slate-950/60 p-3 rounded-xl border border-purple-200/70 dark:border-purple-500/20">
                          <span className="text-[11px] text-purple-700/80 dark:text-purple-300/80 block">{t.results.auraShape}</span>
                          <p className="font-interpretation text-xs font-semibold mt-1 text-indigo-950 dark:text-purple-100">{currentResult.auraShape}</p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-950/60 p-3 rounded-xl border border-purple-200/70 dark:border-purple-500/20">
                          <span className="text-[11px] text-purple-700/80 dark:text-purple-300/80 block">{t.results.element}</span>
                          <p className="font-interpretation text-xs font-semibold mt-1 text-indigo-950 dark:text-purple-100">{currentResult.element}</p>
                        </div>
                        <div className="bg-white/80 dark:bg-slate-950/60 p-3 rounded-xl border border-purple-200/70 dark:border-purple-500/20 col-span-2 sm:col-span-1">
                          <span className="text-[11px] text-purple-700/80 dark:text-purple-300/80 block">{t.results.vibration}</span>
                          <p
                            className={`text-xs font-semibold mt-1 font-mono-num ${
                              (parseInt(currentResult.vibrationLevel, 10) || 0) < 58
                                ? 'text-rose-600 dark:text-rose-400'
                                : (parseInt(currentResult.vibrationLevel, 10) || 0) < 78
                                ? 'text-amber-600 dark:text-amber-300'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {currentResult.vibrationLevel}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="print-card p-5 sm:p-6 rounded-2xl border border-indigo-200/80 dark:border-indigo-500/25 bg-gradient-to-br from-white via-indigo-50/50 to-purple-50/70 dark:from-slate-900/90 dark:via-slate-900/85 dark:to-indigo-950/40 space-y-3 shadow-sm">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-indigo-800 dark:text-purple-200 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-600 dark:text-amber-300" /> {t.results.interpretationTitle}
                      </h3>
                      <div className="font-interpretation text-[14.5px] sm:text-[15.5px] font-medium text-indigo-950/90 dark:text-purple-100/90 space-y-3.5 leading-[1.75] text-justify">
                        {currentResult.interpretation.split('\n\n').map((paragraph, idx) => (
                          <p key={idx}>{paragraph}</p>
                        ))}
                      </div>
                    </div>

                    <div className="print-card rounded-2xl border border-emerald-200/80 dark:border-emerald-500/25 bg-white dark:bg-slate-900/80 shadow-sm overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setLayersExpanded((prev) => !prev)}
                        aria-expanded={layersExpanded}
                        className="w-full p-5 sm:p-6 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <span className="font-display text-lg sm:text-xl font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                          <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                          <span>{t.results.layersTitle}</span>
                          <span className="text-xs font-mono-num font-normal text-slate-500 dark:text-slate-400">
                            ({currentResult.layers?.length || 0})
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0 no-print">
                          <span>{layersExpanded ? t.results.layersHide : t.results.layersShow}</span>
                          {layersExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </span>
                      </button>
                      <div
                        className={`${
                          layersExpanded ? 'grid' : 'hidden print:grid'
                        } px-5 sm:px-6 pb-5 sm:pb-6 grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-slate-100 dark:border-slate-800/80 pt-4`}
                      >
                        {currentResult.layers?.map((layer, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-emerald-50/40 dark:bg-slate-950/50 border border-emerald-200/70 dark:border-slate-800/80 space-y-1">
                            <h4 className="font-display text-sm font-bold text-emerald-800 dark:text-emerald-300">{layer.name}</h4>
                            <p className="font-interpretation text-xs font-medium text-indigo-950/85 dark:text-purple-100/80 leading-relaxed">{layer.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="print-card p-5 sm:p-6 rounded-2xl border border-purple-300/60 dark:border-purple-500/25 bg-purple-50/70 dark:bg-purple-950/25 space-y-3 shadow-sm">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-purple-800 dark:text-amber-200 flex items-center gap-2">
                        <Compass className="w-5 h-5 text-purple-600 dark:text-amber-300" /> {t.results.recommendationsTitle}
                      </h3>
                      <ul className="space-y-2.5">
                        {currentResult.recommendations?.map((rec, idx) => (
                          <li key={idx} className="font-interpretation flex items-start gap-2.5 text-xs sm:text-sm font-medium text-indigo-950/90 dark:text-purple-100/90 leading-relaxed">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Scanner Controls — Fits cleanly inside mobile viewport width */
              <div className="max-w-2xl mx-auto space-y-5">
                {/* Step 1: Target Selector with Full-Color Illustrations (No Sparkles!) */}
                <div className="p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t.scanner.step1Title}
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleResetToStart(true)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.scanner.resetBtn}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleSelectTargetType('persona')}
                      className={`min-h-[92px] p-3 sm:p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                        targetType === 'persona'
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-100 ring-2 ring-purple-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <PersonColorIllustration className="w-11 h-11 sm:w-12 sm:h-12" />
                      <span className="text-xs font-bold whitespace-nowrap">{t.scanner.person}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTargetType('animal')}
                      className={`min-h-[92px] p-3 sm:p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                        targetType === 'animal'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <AnimalColorIllustration className="w-11 h-11 sm:w-12 sm:h-12" />
                      <span className="text-xs font-bold whitespace-nowrap">{t.scanner.animal}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTargetType('reliquia')}
                      className={`min-h-[92px] p-3 sm:p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
                        targetType === 'reliquia'
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/35 text-amber-900 dark:text-amber-100 ring-2 ring-amber-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <RelicColorIllustration className="w-11 h-11 sm:w-12 sm:h-12" />
                      <span className="text-[11px] sm:text-xs font-bold text-center leading-tight">
                        {t.scanner.relic}
                      </span>
                    </button>
                  </div>

                  <div className="pt-1">
                    <label htmlFor="subject-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.scanner.nameLabel}
                    </label>
                    <input
                      id="subject-name"
                      type="text"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder={t.scanner.namePlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                {/* Step 2: Input Mode Selection */}
                <div className="p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      {t.scanner.step2Title}
                    </h2>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => {
                          stopCamera();
                          setInputMode('upload');
                        }}
                        className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                          inputMode === 'upload'
                            ? 'bg-white dark:bg-purple-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {t.scanner.uploadTab}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          startCamera();
                        }}
                        className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1 whitespace-nowrap ${
                          inputMode === 'camera'
                            ? 'bg-white dark:bg-purple-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" /> {t.scanner.cameraTab}
                      </button>
                    </div>
                  </div>

                  {/* Camera View */}
                  {inputMode === 'camera' && (
                    <div className="space-y-4 text-center">
                      <div className="relative rounded-2xl overflow-hidden bg-black aspect-video max-w-md mx-auto border border-slate-800 shadow-xl flex items-center justify-center w-full">
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                        <canvas ref={canvasRef} className="hidden" />
                        <div className="absolute inset-3 border-2 border-purple-400/40 rounded-xl pointer-events-none" />
                      </div>
                      <div className="flex justify-center gap-3">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl iridescent-bg text-white font-bold text-xs shadow-lg hover:opacity-95 transition-opacity flex items-center gap-2"
                        >
                          <Camera className="w-4 h-4" /> {t.scanner.takePhoto}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            stopCamera();
                            setInputMode('upload');
                          }}
                          className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          {t.scanner.cancel}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Upload View */}
                  {inputMode === 'upload' && !cameraActive && (
                    <div className="space-y-3">
                      <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-purple-500 rounded-2xl p-6 text-center transition-colors bg-slate-50 dark:bg-slate-950/40 relative group">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          aria-label={t.scanner.uploadPrompt}
                        />
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-11 h-11 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                              {t.scanner.uploadPrompt}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {t.scanner.uploadHint}
                            </p>
                          </div>
                        </div>
                      </div>

                      {selectedImage && (
                        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 w-28 h-28 mx-auto shadow">
                          <img src={selectedImage} alt={t.scanner.previewAlt} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => setSelectedImage('')}
                            aria-label="Remove photo"
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-950/75 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Step 3: Analyze Trigger & Freemium Status */}
                <div className="text-center pt-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                    {hasFullAccess ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-medium">
                        <Unlock className="w-3.5 h-3.5" />
                        {creatorToken ? t.scanner.creatorModeBadge : t.scanner.fullAccessBadge}
                      </span>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 font-medium">
                          {freeScansRemaining > 0
                            ? freeScansRemaining === 1
                              ? t.scanner.freeRemainingSingular
                              : t.scanner.freeRemainingPlural.replace('{count}', String(freeScansRemaining))
                            : t.scanner.freeCompletedBadge}
                        </span>
                        <button
                          type="button"
                          onClick={openUnlockFlow}
                          className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold hover:underline"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>{t.scanner.unlockCtaInline}</span>
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleAnalyzeAura}
                    disabled={isAnalyzing}
                    className="w-full sm:w-auto min-h-[48px] px-8 py-3.5 rounded-2xl iridescent-bg text-white font-bold text-sm shadow-xl shadow-purple-600/30 hover:opacity-95 transition-transform active:scale-[0.99] flex items-center justify-center gap-2.5 mx-auto disabled:opacity-60"
                  >
                    {!hasFullAccess && freeScansRemaining === 0 ? (
                      <Lock className="w-5 h-5" />
                    ) : (
                      <ScanWaveIcon className="w-5 h-5" />
                    )}
                    {isAnalyzing
                      ? t.scanner.analyzingBtn
                      : !hasFullAccess && freeScansRemaining === 0
                      ? t.scanner.unlockToContinueBtn
                      : t.scanner.detectNowBtn}
                  </button>

                  {isAnalyzing && (
                    <div className="max-w-sm mx-auto mt-4 space-y-2">
                      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 font-mono-num">
                        <span>{t.scanner.decodingText}</span>
                        <span>{analysisProgress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full iridescent-bg transition-all duration-300"
                          style={{ width: `${analysisProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: HISTORY ================= */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold">{t.history.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.history.subtitle}
                </p>
              </div>
              {history.length > 0 && (
                <div className="flex items-center gap-2">
                  {confirmClearHistory ? (
                    <>
                      <button
                        onClick={() => {
                          setHistory([]);
                          setConfirmClearHistory(false);
                          showToast(t.toasts.historyCleared);
                        }}
                        className="px-3 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-500 transition-colors"
                      >
                        {t.history.confirmDelete}
                      </button>
                      <button
                        onClick={() => setConfirmClearHistory(false)}
                        className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                      >
                        {t.history.cancel}
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setConfirmClearHistory(true)}
                      className="px-3 py-2 text-xs font-medium rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> {t.history.clear}
                    </button>
                  )}
                </div>
              )}
            </div>

            {history.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <History className="w-12 h-12 text-slate-400 dark:text-slate-600 mx-auto" />
                <p className="text-slate-600 dark:text-slate-400 text-sm">{t.history.emptyText}</p>
                <button
                  onClick={() => handleResetToStart(true)}
                  className="px-5 py-2.5 text-xs font-semibold rounded-xl iridescent-bg text-white hover:opacity-95 transition-opacity shadow"
                >
                  {t.history.emptyCta}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {history.map((record) => (
                  <div
                    key={record.id}
                    onClick={() => {
                      setCurrentResult(record);
                      setActiveTab('scanner');
                    }}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-purple-500/50 transition-all cursor-pointer group space-y-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">{record.timestamp}</span>
                      <button
                        onClick={(e) => deleteHistoryItem(record.id, e)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                        title={t.history.deleteItemTitle}
                        aria-label={t.history.deleteItemTitle}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-800 relative">
                        <img src={record.imageUrl} alt={record.subjectName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div
                          className="absolute inset-0 opacity-50 mix-blend-screen pointer-events-none"
                          style={{ backgroundColor: record.primaryColorHex }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors truncate">
                          {record.subjectName}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: record.primaryColorHex }} />
                          <span className="text-xs text-slate-600 dark:text-slate-300 truncate">{record.primaryColor}</span>
                        </div>
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono-num mt-0.5 block">
                          {t.history.vibrationLabel}: {record.vibrationLevel}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {record.personalitySummary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: GUIDE ================= */}
        {activeTab === 'guide' && (
          <div className="space-y-6">
            <div className="border-b pb-4 border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-2xl sm:text-3xl font-bold">{t.guide.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                {t.guide.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {t.guide.dictionary.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-2.5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
                      <span className="w-4 h-4 rounded-full shadow-sm border border-black/10 shrink-0" style={{ backgroundColor: item.hex }} />
                      {item.color}
                    </h3>
                    <span className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                      {item.chakra}
                    </span>
                  </div>
                  <p className="font-interpretation text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-justify">
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: COMPATIBILITY ================= */}
        {activeTab === 'compatibility' && (() => {
          const savedScan1 = history.find((h) => h.id === compatScanId1) || history[0];
          const savedScan2 = history.find((h) => h.id === compatScanId2) || history[1] || history[0];
          const usingSaved = compatMode === 'saved' && history.length > 0 && savedScan1 && savedScan2;

          const hex1 = usingSaved ? savedScan1.primaryColorHex || '#7c3aed' : compatColor1;
          const hex2 = usingSaved ? savedScan2.primaryColorHex || '#059669' : compatColor2;
          const label1 = usingSaved ? savedScan1.subjectName : t.compatibility.aura1Badge;
          const label2 = usingSaved ? savedScan2.subjectName : t.compatibility.aura2Badge;
          const isSameTone = hex1.toLowerCase() === hex2.toLowerCase();

          return (
            <div className="max-w-xl mx-auto space-y-6">
              <div className="text-center space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold">{t.compatibility.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {t.compatibility.subtitle}
                </p>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 space-y-5 shadow-sm">
                {/* Mode Toggle: By Colors vs My Saved Scans */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => setCompatMode('colors')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      compatMode === 'colors'
                        ? 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t.compatibility.modeColors}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompatMode('saved')}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      compatMode === 'saved'
                        ? 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t.compatibility.modeSaved}
                  </button>
                </div>

                {compatMode === 'saved' && history.length < 2 && (
                  <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 rounded-xl px-3.5 py-2.5 text-center">
                    {t.compatibility.needMoreScansHint}
                  </p>
                )}

                {compatMode === 'saved' && history.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">{t.compatibility.scan1Label}</label>
                      <select
                        value={savedScan1?.id || ''}
                        onChange={(e) => setCompatScanId1(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                      >
                        {history.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.subjectName} — {item.primaryColor}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">{t.compatibility.scan2Label}</label>
                      <select
                        value={savedScan2?.id || ''}
                        onChange={(e) => setCompatScanId2(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                      >
                        {history.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.subjectName} — {item.primaryColor}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">{t.compatibility.color1Label}</label>
                      <select
                        value={compatColor1}
                        onChange={(e) => setCompatColor1(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                      >
                        {t.guide.dictionary.map((item, idx) => (
                          <option key={idx} value={item.hex}>
                            {item.color}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400 block">{t.compatibility.color2Label}</label>
                      <select
                        value={compatColor2}
                        onChange={(e) => setCompatColor2(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm focus:outline-none focus:border-purple-500"
                      >
                        {t.guide.dictionary.map((item, idx) => (
                          <option key={idx} value={item.hex}>
                            {item.color}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Visual Overlapping Dual-Halo Preview */}
                <div className="relative rounded-2xl bg-slate-950 border border-purple-500/20 p-5 flex flex-col items-center justify-center gap-3 overflow-hidden">
                  <div className="relative flex items-center justify-center h-28 w-full">
                    <div
                      className="w-24 h-24 rounded-full -mr-4 flex items-center justify-center relative overflow-hidden border-2 shadow-lg transition-all"
                      style={{
                        borderColor: hex1,
                        boxShadow: `0 0 28px ${hex1}88`,
                        background: `radial-gradient(circle, ${hex1}66 0%, transparent 75%)`,
                      }}
                    >
                      {usingSaved && savedScan1.imageUrl && (
                        <img
                          src={savedScan1.imageUrl}
                          alt={savedScan1.subjectName}
                          className="w-full h-full object-cover opacity-85"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>
                    <div
                      className="w-24 h-24 rounded-full -ml-4 flex items-center justify-center relative overflow-hidden border-2 shadow-lg transition-all"
                      style={{
                        borderColor: hex2,
                        boxShadow: `0 0 28px ${hex2}88`,
                        background: `radial-gradient(circle, ${hex2}66 0%, transparent 75%)`,
                      }}
                    >
                      {usingSaved && savedScan2.imageUrl && (
                        <img
                          src={savedScan2.imageUrl}
                          alt={savedScan2.subjectName}
                          className="w-full h-full object-cover opacity-85"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-xs text-slate-200 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: hex1 }} />
                      <span className="truncate max-w-[130px]">{label1}</span>
                    </span>
                    <span className="text-slate-500">+</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: hex2 }} />
                      <span className="truncate max-w-[130px]">{label2}</span>
                    </span>
                  </div>
                </div>

                {/* Poetic Teaser Preview (always visible) */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1 text-center">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
                    {t.compatibility.teaserLabel}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 italic leading-relaxed">
                    "{isSameTone ? t.compatibility.teaserSame : t.compatibility.teaserDiff}"
                  </p>
                </div>

                {hasFullAccess ? (
                  <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/25 border border-purple-200 dark:border-purple-500/20 space-y-2 text-center">
                    <h4 className="text-sm font-bold text-purple-800 dark:text-purple-300">{t.compatibility.resultTitle}</h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {isSameTone
                        ? t.compatibility.sameColorDesc
                        : t.compatibility.diffColorDesc}
                    </p>
                    <p className="text-xs font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold pt-1">
                      {isSameTone ? t.compatibility.affinitySame : t.compatibility.affinityDiff}
                    </p>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-300/60 dark:border-amber-500/30 space-y-3 text-center">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                      <Lock className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.compatibility.lockedTitle}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                      {t.compatibility.lockedDesc}
                    </p>
                    <button
                      type="button"
                      onClick={openUnlockFlow}
                      className="min-h-[42px] px-5 py-2 rounded-xl iridescent-bg text-white font-bold text-xs shadow-md hover:opacity-95 transition-opacity inline-flex items-center gap-2"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>{t.compatibility.lockedBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </main>

      {/* Footer with Real Visitor Counter (excluding creator) & Mercado Pago / PayPal Cafecito */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-8 border-t border-slate-200 dark:border-slate-800/80 mt-10 space-y-6 text-center text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={openCreatorPanel}
            title="Ver estadísticas en detalle (países y consultas)"
            className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-xs hover:border-purple-400 dark:hover:border-purple-500/50 hover:shadow-md transition-all cursor-pointer font-mono-num text-xs text-slate-700 dark:text-slate-300"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Users className="w-4 h-4 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform" />
            <span>
              {t.footer.realVisits} <strong className="text-emerald-600 dark:text-emerald-400 text-sm font-bold">{visitorCount}</strong>
            </span>
            <span className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold underline group-hover:text-purple-500">
              Ver detalle →
            </span>
          </button>
        </div>

        <div className="max-w-xl mx-auto p-5 rounded-2xl border border-purple-200 dark:border-purple-500/25 bg-white dark:bg-slate-900/70 space-y-3 shadow-sm">
          <p className="font-display text-base sm:text-lg text-slate-800 dark:text-slate-200 italic font-semibold">
            "{t.footer.cafecitoQuote}"
          </p>
          <p className="text-xs text-purple-700 dark:text-purple-300 font-medium">
            {t.footer.cafecitoUnlockNote}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowCafecitoPanel(true)}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-transform hover:scale-[1.02]"
            >
              <Coffee className="w-4 h-4" />
              <span>{t.footer.cafecitoButton}</span>
            </button>
            {!hasFullAccess && (
              <button
                type="button"
                onClick={() => {
                  setUnlockTab('receipt');
                  openUnlockFlow();
                }}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300 underline"
              >
                {t.footer.alreadyInvited}
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
            {t.footer.tagline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-[11px] text-slate-400/80 dark:text-slate-600">
            <button
              type="button"
              onClick={toggleCreatorExclusion}
              className="hover:text-slate-600 dark:hover:text-slate-400 underline transition-colors"
            >
              {excludeCreatorVisits ? t.footer.creatorExclusionActive : t.footer.creatorExclusionEnable}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={openCreatorPanel}
              className="hover:text-slate-600 dark:hover:text-slate-400 transition-colors inline-flex items-center gap-1"
            >
              <KeyRound className="w-3 h-3" />
              <span>{creatorToken ? t.footer.creatorPanelActive : t.footer.creatorAccess}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Pro Unlock Modal */}
      {showUnlockModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unlock-modal-title"
          onClick={() => setShowUnlockModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm no-print overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-purple-400/35 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-5 my-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl iridescent-bg text-white flex items-center justify-center shrink-0 shadow-md">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="unlock-modal-title" className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {t.unlockModal.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.unlockModal.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                aria-label="Close"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t.unlockModal.benefit1}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t.unlockModal.benefit2}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t.unlockModal.benefit3}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>{t.unlockModal.benefit4}</span>
              </div>
            </div>

            {/* Step 1: Payment Links */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.unlockModal.step1Title}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href="https://www.mercadopago.com.ar/link/26C1zJr"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setClaimMethod('mercadopago')}
                  className="min-h-[48px] flex items-center justify-between px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-sm transition-transform hover:scale-[1.01]"
                >
                  <div className="text-left">
                    <div className="text-sm font-bold">Mercado Pago</div>
                    <div className="text-[11px] opacity-85 font-medium">{t.unlockModal.mpSubtitle}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>

                <a
                  href="https://paypal.me/margsaft/1.99USD"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setClaimMethod('paypal')}
                  className="min-h-[48px] flex items-center justify-between px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition-transform hover:scale-[1.01]"
                >
                  <div className="text-left">
                    <div className="text-sm font-bold">PayPal</div>
                    <div className="text-[11px] opacity-90 font-medium">{t.unlockModal.paypalSubtitle}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>

            {/* Step 2: Activation via Receipt or Code */}
            <div className="space-y-3 pt-1 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.unlockModal.step2Title}
                </p>
                <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setUnlockTab('receipt');
                      setUnlockError(null);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      unlockTab === 'receipt'
                        ? 'bg-white dark:bg-purple-600 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t.unlockModal.tabReceipt}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUnlockTab('code');
                      setUnlockError(null);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      unlockTab === 'code'
                        ? 'bg-white dark:bg-purple-600 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t.unlockModal.tabCode}
                  </button>
                </div>
              </div>

              {unlockError && (
                <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300">
                  {unlockError}
                </div>
              )}

              {unlockTab === 'receipt' ? (
                <form onSubmit={handleSubmitPaymentClaim} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setClaimMethod('mercadopago')}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                        claimMethod === 'mercadopago'
                          ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t.unlockModal.paidMp}
                    </button>
                    <button
                      type="button"
                      onClick={() => setClaimMethod('paypal')}
                      className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                        claimMethod === 'paypal'
                          ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {t.unlockModal.paidPaypal}
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.unlockModal.refLabel}
                    </label>
                    <input
                      type="text"
                      value={claimReference}
                      onChange={(e) => setClaimReference(e.target.value)}
                      placeholder={t.unlockModal.refPlaceholder}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.unlockModal.emailLabel}
                    </label>
                    <input
                      type="email"
                      value={claimEmail}
                      onChange={(e) => setClaimEmail(e.target.value)}
                      placeholder={t.unlockModal.emailPlaceholder}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingUnlock}
                    className="w-full min-h-[44px] rounded-xl iridescent-bg text-white font-bold text-xs sm:text-sm shadow-md hover:opacity-95 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>{isSubmittingUnlock ? t.unlockModal.activatingBtn : t.unlockModal.confirmUnlockBtn}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyActivationCode} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.unlockModal.codeLabel}
                    </label>
                    <input
                      type="text"
                      value={activationCodeInput}
                      onChange={(e) => setActivationCodeInput(e.target.value.toUpperCase())}
                      placeholder={t.unlockModal.codePlaceholder}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-mono-num uppercase text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmittingUnlock}
                    className="w-full min-h-[44px] rounded-xl iridescent-bg text-white font-bold text-xs sm:text-sm shadow-md hover:opacity-95 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>{isSubmittingUnlock ? t.unlockModal.validatingBtn : t.unlockModal.activateCodeBtn}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Creator Admin Modal */}
      {showCreatorModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="creator-modal-title"
          onClick={() => setShowCreatorModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm no-print overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-purple-400/35 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4 my-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="creator-modal-title" className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t.creatorModal.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {creatorToken ? t.creatorModal.subtitleActive : t.creatorModal.subtitleLogin}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreatorModal(false)}
                aria-label="Close"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {creatorError && (
              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300">
                {creatorError}
              </div>
            )}

            {!creatorToken ? (
              <form onSubmit={handleCreatorPinSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.creatorModal.pinLabel}
                  </label>
                  <input
                    type="password"
                    value={creatorPinInput}
                    onChange={(e) => setCreatorPinInput(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isCreatorBusy}
                  className="w-full min-h-[44px] rounded-xl iridescent-bg text-white font-bold text-xs sm:text-sm shadow hover:opacity-95 transition-opacity disabled:opacity-60"
                >
                  {isCreatorBusy ? t.creatorModal.verifyingBtn : t.creatorModal.loginBtn}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                {/* Sub-tab Navigation */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
                  <button
                    type="button"
                    onClick={() => setCreatorSubTab('visits')}
                    className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-all truncate ${
                      creatorSubTab === 'visits'
                        ? 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {t.creatorModal.visitsTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatorSubTab('consultations')}
                    className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-all truncate ${
                      creatorSubTab === 'consultations'
                        ? 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {t.creatorModal.consultationsTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatorSubTab('codes')}
                    className={`min-h-[36px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-all truncate ${
                      creatorSubTab === 'codes'
                        ? 'bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-200 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {t.creatorModal.codesTab}
                  </button>
                </div>

                {/* Subtab 1: Visits & Countries */}
                {creatorSubTab === 'visits' && (
                  <div className="space-y-4">
                    {/* Cloud Sync Status Banner */}
                    {firebaseUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && firebaseUser.emailVerified ? (
                      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
                        <span className="font-medium truncate">
                          Firebase conectado ({firebaseUser.email})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[10px] font-bold shrink-0">
                          En la nube
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                        <span className="font-medium">
                          Conecta tu cuenta Google para ver el historial guardado en Firebase:
                        </span>
                        <button
                          type="button"
                          onClick={handleCreatorGoogleSync}
                          className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold transition-colors shrink-0"
                        >
                          Conectar Google
                        </button>
                      </div>
                    )}

                    {/* 4 Metric Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">Total Visitas</span>
                        <strong className="text-xl sm:text-2xl font-mono-num font-extrabold text-emerald-600 dark:text-emerald-400">
                          {firestoreStats?.totalVisits ?? creatorDashboard?.visitorStats?.totalVisits ?? visitorCount}
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">{t.creatorModal.uniqueVisitorsLabel}</span>
                        <strong className="text-xl sm:text-2xl font-mono-num font-extrabold text-purple-600 dark:text-purple-400">
                          {firestoreStats?.uniqueVisitors ?? creatorDashboard?.visitorStats?.uniqueVisitors ?? 1}
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">{t.creatorModal.activeCountriesLabel}</span>
                        <strong className="text-xl sm:text-2xl font-mono-num font-extrabold text-amber-600 dark:text-amber-400">
                          {Object.keys(
                            firestoreStats?.countriesCount && Object.keys(firestoreStats.countriesCount).length > 0
                              ? firestoreStats.countriesCount
                              : creatorDashboard?.visitorStats?.countriesCount || {}
                          ).length}
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block tracking-wider">{t.creatorModal.totalConsultationsLabel}</span>
                        <strong className="text-xl sm:text-2xl font-mono-num font-extrabold text-cyan-600 dark:text-cyan-400">
                          {creatorDashboard?.visitorStats?.consultationsLog?.length ?? 0}
                        </strong>
                      </div>
                    </div>

                    {/* Toolbar: Live Refresh, Test Hit, Calibration, and Exclusion Toggle */}
                    <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => creatorToken && loadCreatorDashboard(creatorToken)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-colors"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-purple-600" />
                            <span>{t.creatorModal.refreshStatsBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleTestHit}
                            title="Registra una visita de prueba de inmediato para verificar que el contador funciona"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-2xs transition-all active:scale-95"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-emerald-100" />
                            <span>{t.creatorModal.testHitBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowCalibrateModal((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-300 hover:text-purple-600 transition-colors"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>{t.creatorModal.calibrateBtn}</span>
                          </button>
                        </div>

                        {/* Exclusion Switch */}
                        <label className="inline-flex items-center gap-2 cursor-pointer text-xs select-none">
                          <input
                            type="checkbox"
                            checked={excludeCreatorVisits}
                            onChange={toggleCreatorExclusion}
                            className="w-4 h-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500 cursor-pointer"
                          />
                          <span className="text-slate-700 dark:text-slate-300 font-medium">
                            {t.creatorModal.excludeVisitsLabel}
                          </span>
                        </label>
                      </div>

                      {/* Optional inline calibration box */}
                      {showCalibrateModal && (
                        <form onSubmit={handleCalibrateCounter} className="flex items-center gap-2 pt-2 border-t border-purple-500/20">
                          <input
                            type="number"
                            min="1"
                            max="1000000"
                            value={calibrateValue}
                            onChange={(e) => setCalibrateValue(e.target.value)}
                            placeholder="Ej. 150"
                            className="w-32 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:border-purple-500"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors"
                          >
                            Guardar número base
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowCalibrateModal(false)}
                            className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-700"
                          >
                            Cancelar
                          </button>
                        </form>
                      )}
                    </div>

                    {/* Breakdown by Country */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                          <Globe className="w-3.5 h-3.5 text-purple-600" />
                          <span>{t.creatorModal.countriesTitle}</span>
                        </h4>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Total acumulado
                        </span>
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                        {(() => {
                          const countries =
                            firestoreStats?.countriesCount && Object.keys(firestoreStats.countriesCount).length > 0
                              ? firestoreStats.countriesCount
                              : creatorDashboard?.visitorStats?.countriesCount || {};
                          const entries = Object.entries(countries).sort((a, b) => b[1] - a[1]);
                          const maxCount = entries.length > 0 ? entries[0][1] : 1;
                          const totalCountryHits = entries.reduce((acc, curr) => acc + curr[1], 0) || 1;

                          if (entries.length === 0) {
                            return (
                              <p className="text-xs text-slate-500 py-3 text-center">
                                Aún no se registran visitas por país geolocalizadas.
                              </p>
                            );
                          }

                          return entries.map(([country, count]) => {
                            const pct = Math.round((count / totalCountryHits) * 100);
                            const barWidth = Math.max(10, Math.round((count / maxCount) * 100));
                            return (
                              <div
                                key={country}
                                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2">
                                    <span className="text-base leading-none">{getCountryFlag(country)}</span>
                                    <span>{country}</span>
                                  </span>
                                  <span className="font-mono-num font-bold px-2 py-0.5 rounded bg-purple-500/15 text-purple-700 dark:text-purple-300">
                                    {count} {count === 1 ? 'visita' : 'visitas'} ({pct}%)
                                  </span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-emerald-500 transition-all duration-500"
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* Live Recent Visits Feed */}
                    {creatorDashboard?.visitorStats?.recentVisits && creatorDashboard.visitorStats.recentVisits.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{t.creatorModal.recentVisitsTitle}</span>
                        </h4>
                        <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                          {creatorDashboard.visitorStats.recentVisits.map((vis) => (
                            <div
                              key={vis.id}
                              className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800/80 text-[11px]"
                            >
                              <span className="inline-flex items-center gap-2 truncate">
                                <span className="text-sm">{getCountryFlag(vis.country)}</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{vis.country}</span>
                                {vis.isNewVisitor ? (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                    Nuevo
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                    Sesión
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-mono-num">
                                {new Date(vis.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Subtab 2: Consultations Log */}
                {creatorSubTab === 'consultations' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {t.creatorModal.consultationsTitle}
                      </h4>
                      <span className="text-xs font-mono-num font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300">
                        {creatorDashboard?.visitorStats?.consultationsLog?.length ?? 0} registros
                      </span>
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {creatorDashboard?.visitorStats?.consultationsLog?.length ? (
                        creatorDashboard.visitorStats.consultationsLog.map((scan) => (
                          <div
                            key={scan.id}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                                {scan.subjectName} <span className="font-normal text-slate-500 capitalize">({scan.targetType})</span>
                              </span>
                              <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                                {scan.vibrationLevel}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-2.5 h-2.5 rounded-full inline-block shadow-sm" style={{ backgroundColor: scan.primaryColor.includes('#') ? scan.primaryColor : '#7c3aed' }} />
                                <span className="font-semibold text-slate-700 dark:text-slate-300">{scan.primaryColor}</span>
                                <span>·</span>
                                <span className="inline-flex items-center gap-1">{getCountryFlag(scan.country)} {scan.country}</span>
                              </span>
                              <span className="font-mono-num">{new Date(scan.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-500 py-6 text-center">{t.creatorModal.noConsultations}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Subtab 3: Codes & Payments */}
                {creatorSubTab === 'codes' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          {t.creatorModal.codesTitle}
                        </h4>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isCreatorBusy}
                            onClick={() => handleGenerateActivationCode(false)}
                            className="px-2.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> {t.creatorModal.oneUseBtn}
                          </button>
                          <button
                            type="button"
                            disabled={isCreatorBusy}
                            onClick={() => handleGenerateActivationCode(true)}
                            className="px-2.5 py-1.5 rounded-lg border border-purple-500/40 text-purple-700 dark:text-purple-300 hover:bg-purple-500/10 text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> {t.creatorModal.multiUseBtn}
                          </button>
                        </div>
                      </div>

                      {/* Master Codes Card */}
                      <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/30 text-xs space-y-1.5 mb-2">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-purple-800 dark:text-purple-200">PIN Creador (Admin):</span>
                          <code className="font-mono-num font-bold px-2 py-0.5 rounded bg-purple-200 dark:bg-purple-900/60 text-purple-900 dark:text-purple-100">182449</code>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-purple-800 dark:text-purple-200">Pase PayPal / Pro (Desbloqueo):</span>
                          <code className="font-mono-num font-bold px-2 py-0.5 rounded bg-purple-200 dark:bg-purple-900/60 text-purple-900 dark:text-purple-100">AURA27</code>
                        </div>
                      </div>

                      <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                        {creatorDashboard?.activationCodes.length ? (
                          creatorDashboard.activationCodes.map((c) => (
                            <div
                              key={c.code}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <code className="font-mono-num font-bold text-slate-900 dark:text-slate-100">{c.code}</code>
                                <span className="text-[10px] text-slate-500">
                                  {c.multiUse ? t.creatorModal.multiUseLabel : c.usedBy ? t.creatorModal.usedLabel : t.creatorModal.availableLabel}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(c.code);
                                    showToast(`${t.toasts.copiedPrefix}${c.code}`);
                                  }}
                                  className="p-1 text-slate-500 hover:text-purple-500"
                                  title="Copy"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteActivationCode(c.code)}
                                  className="p-1 text-red-500 hover:text-red-700"
                                  title="Delete code"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-500 py-1">No hay códigos personalizados adicionales.</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        {t.creatorModal.claimsTitle}
                      </h4>
                      <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1">
                        {creatorDashboard?.paymentClaims.length ? (
                          creatorDashboard.paymentClaims.map((claim) => (
                            <div
                              key={claim.id}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {claim.method === 'mercadopago' ? 'Mercado Pago' : 'PayPal'} · {claim.reference}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {claim.email || t.creatorModal.noEmail} · {claim.status === 'active' ? t.creatorModal.statusActive : t.creatorModal.statusRevoked}
                                </div>
                              </div>
                              {claim.status === 'active' && (
                                <button
                                  type="button"
                                  onClick={() => handleRevokeClaim(claim.id)}
                                  className="px-2 py-1 rounded text-[11px] text-red-600 dark:text-red-400 hover:bg-red-500/10 inline-flex items-center gap-1 shrink-0"
                                >
                                  <Ban className="w-3 h-3" /> {t.creatorModal.revokeBtn}
                                </button>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-slate-500 py-2">{t.creatorModal.noClaims}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleCreatorLogout}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {t.creatorModal.logoutBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cafecito Payment Method Modal (Sin precios visibles) */}
      {showCafecitoPanel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cafecito-modal-title"
          onClick={() => setShowCafecitoPanel(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-purple-300/40 dark:border-purple-500/30 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5 text-center"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="cafecito-modal-title" className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {t.cafecitoModal.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.cafecitoModal.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCafecitoPanel(false)}
                aria-label="Close"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.cafecitoModal.body}
            </p>

            <div className="space-y-3">
              <a
                href="https://www.mercadopago.com.ar/link/26C1zJr"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setClaimMethod('mercadopago');
                  setShowCafecitoPanel(false);
                  if (!hasFullAccess) {
                    setUnlockTab('receipt');
                    openUnlockFlow();
                  }
                }}
                className="w-full min-h-[48px] flex items-center justify-between px-4 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-sm transition-transform hover:scale-[1.01]"
              >
                <span className="flex items-center gap-2.5">
                  <Coffee className="w-4 h-4" />
                  <span>{t.cafecitoModal.mpLabel}</span>
                </span>
                <ExternalLink className="w-4 h-4 opacity-80" />
              </a>

              <a
                href="https://paypal.me/margsaft/1.99USD"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setClaimMethod('paypal');
                  setShowCafecitoPanel(false);
                  if (!hasFullAccess) {
                    setUnlockTab('receipt');
                    openUnlockFlow();
                  }
                }}
                className="w-full min-h-[48px] flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-sm transition-transform hover:scale-[1.01]"
              >
                <span className="flex items-center gap-2.5">
                  <Coffee className="w-4 h-4" />
                  <span>{t.cafecitoModal.paypalLabel}</span>
                </span>
                <ExternalLink className="w-4 h-4 opacity-80" />
              </a>
            </div>

            {!hasFullAccess && (
              <button
                type="button"
                onClick={() => {
                  setShowCafecitoPanel(false);
                  setUnlockTab('receipt');
                  openUnlockFlow();
                }}
                className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline pt-1"
              >
                {t.cafecitoModal.alreadyInvitedLink}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Thumb Navigation Bar */}
      <nav
        aria-label={t.nav.mobileNavLabel}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 h-16 no-print"
      >
        <button
          type="button"
          onClick={() => handleResetToStart(true)}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeTab === 'scanner' ? 'text-purple-600 dark:text-purple-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <ScanWaveIcon className="w-5 h-5" />
          <span>{t.nav.scanner}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeTab === 'history' ? 'text-purple-600 dark:text-purple-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <History className="w-5 h-5" />
          <span>{t.nav.history}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('guide')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeTab === 'guide' ? 'text-purple-600 dark:text-purple-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>{t.nav.guide}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('compatibility')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            activeTab === 'compatibility' ? 'text-purple-600 dark:text-purple-400 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>{t.nav.compatibilityShort}</span>
        </button>
      </nav>
    </div>
  );
}
