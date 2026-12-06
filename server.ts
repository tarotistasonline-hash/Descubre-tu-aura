import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const VISITOR_FILE = path.resolve(__dirname, ".visitor-stats.json");
const PRO_ACCESS_FILE = path.resolve(__dirname, ".pro-access.json");
const FREE_SCAN_LIMIT = 2;
const CREATOR_PIN_VALUE = process.env.CREATOR_PIN || "182449";
const PAYPAL_UNLOCK_CODE = (process.env.PRO_UNLOCK_CODE || "AURA27").trim().toUpperCase();

type AppLang = "es" | "en" | "pt" | "fr";

function normalizeLang(value: unknown): AppLang {
  if (value === "en" || value === "pt" || value === "fr") return value;
  return "es";
}

const WELCOME_VOICE_TEXT_BY_LANG: Record<AppLang, string> = {
  es: "Bienvenido a Descubre tu Aura... Tómate un instante... y respira profundo. El aura es el campo luminoso y sutil que envuelve a cada persona, a cada animal y a cada reliquia cargada de memoria. En sus matices y frecuencias se reflejan tu estado emocional, tu claridad interior y el equilibrio de tus chakras. A través de tu cámara o tus fotografías, revelamos el significado profundo de tu luz... para ayudarte a comprender tu esencia... y armonizar tu energía.",
  en: "Welcome to Discover Your Aura... Pause for a moment... and breathe deeply. The aura is the luminous, subtle field that surrounds every person, every animal, and every cherished keepsake. Within its hues and frequencies lie reflections of your emotional state, your inner clarity, and the balance of your chakras. Through your camera or photographs, we reveal the deeper meaning of your light... to help you understand your essence... and harmonize your energy.",
  pt: "Bem-vindo ao Descubra sua Aura... Pare por um instante... e respire fundo. A aura é o campo luminoso e sutil que envolve cada pessoa, cada animal e cada relíquia carregada de memória. Em seus matizes e frequências refletem-se seu estado emocional, sua clareza interior e o equilíbrio dos seus chakras. Através da sua câmera ou fotografias, revelamos o significado profundo da sua luz... para ajudá-lo a compreender sua essência... e harmonizar sua energia.",
  fr: "Bienvenue dans Découvrez votre Aura... Prenez un instant... et respirez profondément. L'aura est le champ lumineux et subtil qui enveloppe chaque personne, chaque animal et chaque relique chargée de mémoire. Dans ses nuances et fréquences se reflètent votre état émotionnel, votre clarté intérieure et l'équilibre de vos chakras. À travers votre appareil photo ou vos photographies, nous révélons le sens profond de votre lumière... pour vous aider à comprendre votre essence... et harmoniser votre énergie.",
};

const TTS_STYLE_BY_LANG: Record<AppLang, string> = {
  es: "Deep, solemn, calm, unhurried male narrator voice speaking neutral Latin American Spanish (español latino neutro), warm and contemplative with serene pauses.",
  en: "Deep, solemn, calm, unhurried male narrator voice speaking clear neutral English, warm and contemplative with serene pauses.",
  pt: "Deep, solemn, calm, unhurried male narrator voice speaking clear neutral Brazilian Portuguese, warm and contemplative with serene pauses.",
  fr: "Deep, solemn, calm, unhurried male narrator voice speaking clear neutral French, warm and contemplative with serene pauses.",
};

function getWelcomeVoiceFile(lang: AppLang): string {
  if (lang === "es") return path.resolve(__dirname, ".welcome-voice-v2.wav");
  return path.resolve(__dirname, `.welcome-voice-${lang}-v2.wav`);
}

interface ConsultationRecord {
  id: string;
  timestamp: string;
  subjectName: string;
  targetType: string;
  primaryColor: string;
  vibrationLevel: string;
  country: string;
  lang: string;
}

interface RecentVisitRecord {
  id: string;
  timestamp: string;
  country: string;
  isNewVisitor: boolean;
}

interface VisitorStats {
  totalVisits: number;
  seenIds: string[];
  seenSessions?: Record<string, number>;
  countriesCount: Record<string, number>;
  consultationsLog: ConsultationRecord[];
  recentVisits?: RecentVisitRecord[];
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return hash;
}

function detectCountry(req: express.Request, bodyCountry?: string, timezone?: string, lang?: string): string {
  if (typeof bodyCountry === "string" && bodyCountry.trim().length >= 2) {
    return bodyCountry.trim();
  }
  if (typeof timezone === "string") {
    const tz = timezone.toLowerCase();
    if (tz.includes("argentina") || tz.includes("buenos_aires") || tz.includes("cordoba") || tz.includes("mendoza") || tz.includes("rosario") || tz.includes("tucuman")) return "Argentina";
    if (tz.includes("madrid") || tz.includes("canary") || tz.includes("barcelona") || tz.includes("ceuta")) return "España";
    if (tz.includes("mexico") || tz.includes("cancun") || tz.includes("monterrey") || tz.includes("tijuana") || tz.includes("merida")) return "México";
    if (tz.includes("bogota")) return "Colombia";
    if (tz.includes("santiago")) return "Chile";
    if (tz.includes("montevideo")) return "Uruguay";
    if (tz.includes("lima")) return "Perú";
    if (tz.includes("sao_paulo") || tz.includes("brazil") || tz.includes("rio") || tz.includes("fortaleza") || tz.includes("belem")) return "Brasil";
    if (tz.includes("new_york") || tz.includes("chicago") || tz.includes("los_angeles") || tz.includes("denver") || tz.includes("phoenix") || tz.includes("detroit") || tz.includes("indiana")) return "Estados Unidos";
    if (tz.includes("paris")) return "Francia";
    if (tz.includes("london")) return "Reino Unido";
    if (tz.includes("berlin")) return "Alemania";
    if (tz.includes("rome")) return "Italia";
    if (tz.includes("caracas")) return "Venezuela";
    if (tz.includes("asuncion")) return "Paraguay";
    if (tz.includes("la_paz")) return "Bolivia";
    if (tz.includes("quito") || tz.includes("guayaquil")) return "Ecuador";
    if (tz.includes("panama")) return "Panamá";
    if (tz.includes("costa_rica")) return "Costa Rica";
  }
  const cfCountry = req.headers["cf-ipcountry"] || req.headers["x-country"] || req.headers["x-vercel-ip-country"];
  if (typeof cfCountry === "string" && cfCountry.length === 2) {
    const code = cfCountry.toUpperCase();
    const map: Record<string, string> = {
      AR: "Argentina", ES: "España", MX: "México", US: "Estados Unidos",
      CO: "Colombia", CL: "Chile", UY: "Uruguay", PE: "Perú",
      BR: "Brasil", FR: "Francia", DE: "Alemania", IT: "Italia",
      GB: "Reino Unido", VE: "Venezuela", PY: "Paraguay", BO: "Bolivia",
      EC: "Ecuador", CA: "Canadá",
    };
    if (map[code]) return map[code];
  }
  const acceptLang = String(req.headers["accept-language"] || lang || "").toLowerCase();
  if (acceptLang.includes("es-ar")) return "Argentina";
  if (acceptLang.includes("es-es")) return "España";
  if (acceptLang.includes("es-mx")) return "México";
  if (acceptLang.includes("es-co")) return "Colombia";
  if (acceptLang.includes("es-cl")) return "Chile";
  if (acceptLang.includes("es-uy")) return "Uruguay";
  if (acceptLang.includes("es-pe")) return "Perú";
  if (acceptLang.includes("pt-br") || acceptLang.includes("pt")) return "Brasil";
  if (acceptLang.includes("fr-fr") || acceptLang.includes("fr")) return "Francia";
  if (acceptLang.includes("es")) return "Argentina";
  return "Argentina";
}

function loadVisitorStats(): VisitorStats {
  try {
    if (fs.existsSync(VISITOR_FILE)) {
      const raw = fs.readFileSync(VISITOR_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (typeof parsed.totalVisits === "number") {
        const stats: VisitorStats = {
          totalVisits: Math.max(parsed.totalVisits, 1),
          seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
          seenSessions: parsed.seenSessions && typeof parsed.seenSessions === "object" ? parsed.seenSessions : {},
          countriesCount: parsed.countriesCount && typeof parsed.countriesCount === "object" ? parsed.countriesCount : {},
          consultationsLog: Array.isArray(parsed.consultationsLog) ? parsed.consultationsLog : [],
          recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits : [],
        };
        if (Object.keys(stats.countriesCount).length === 0) {
          stats.countriesCount = { Argentina: Math.max(stats.totalVisits, 1) };
        }
        return stats;
      }
    }
  } catch {
    // Ignore read error and start fresh
  }
  return {
    totalVisits: 1,
    seenIds: [],
    seenSessions: {},
    countriesCount: { Argentina: 1 },
    consultationsLog: [],
    recentVisits: [],
  };
}

function saveVisitorStats(stats: VisitorStats): void {
  try {
    fs.writeFileSync(VISITOR_FILE, JSON.stringify(stats), "utf-8");
  } catch {
    // Non-fatal in ephemeral containers
  }
}

let visitorStats: VisitorStats = loadVisitorStats();

interface ActivationCodeRecord {
  code: string;
  createdAt: string;
  multiUse: boolean;
  usedBy?: string;
  usedAt?: string;
}

interface PaymentClaimRecord {
  id: string;
  visitorId: string;
  method: "mercadopago" | "paypal";
  reference: string;
  email: string;
  createdAt: string;
  status: "active" | "revoked";
}

interface ProAccessStore {
  freeScansByVisitor: Record<string, number>;
  unlockedVisitors: Record<string, { unlockedAt: string; method: string; reference: string }>;
  activationCodes: ActivationCodeRecord[];
  paymentClaims: PaymentClaimRecord[];
  creatorPinHash?: string;
  creatorSessions: string[];
}

function loadProStore(): ProAccessStore {
  try {
    if (fs.existsSync(PRO_ACCESS_FILE)) {
      const raw = fs.readFileSync(PRO_ACCESS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return {
        freeScansByVisitor: parsed.freeScansByVisitor && typeof parsed.freeScansByVisitor === "object" ? parsed.freeScansByVisitor : {},
        unlockedVisitors: parsed.unlockedVisitors && typeof parsed.unlockedVisitors === "object" ? parsed.unlockedVisitors : {},
        activationCodes: Array.isArray(parsed.activationCodes) ? parsed.activationCodes : [],
        paymentClaims: Array.isArray(parsed.paymentClaims) ? parsed.paymentClaims : [],
        creatorPinHash: typeof parsed.creatorPinHash === "string" ? parsed.creatorPinHash : undefined,
        creatorSessions: Array.isArray(parsed.creatorSessions) ? parsed.creatorSessions : [],
      };
    }
  } catch {
    // Ignore read error and start fresh
  }
  return {
    freeScansByVisitor: {},
    unlockedVisitors: {},
    activationCodes: [],
    paymentClaims: [],
    creatorSessions: [],
  };
}

function saveProStore(store: ProAccessStore): void {
  try {
    fs.writeFileSync(PRO_ACCESS_FILE, JSON.stringify(store), "utf-8");
  } catch {
    // Non-fatal in ephemeral containers
  }
}

let proStore: ProAccessStore = loadProStore();

function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pin, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPinAgainstHash(pin: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuf = crypto.scryptSync(pin, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

function isCreatorAuthenticated(req: express.Request): boolean {
  const token = req.header("x-creator-token");
  if (!token || typeof token !== "string") return false;
  return proStore.creatorSessions.includes(token);
}

function sanitizeVisitorId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length < 4 || trimmed.length > 128) return null;
  return trimmed;
}

const FALLBACK_BY_LANG: Record<AppLang, Record<string, Array<Record<string, unknown>>>> = {
  es: {
    persona: [
      {
        primaryColor: "Violeta Místico",
        primaryColorHex: "#7c3aed",
        secondaryColor: "Índigo Profundo",
        secondaryColorHex: "#3b82f6",
        auraShape: "Luminoso, expansivo y en forma de corona radiante",
        vibrationLevel: "94%",
        chakraDominant: "Tercer Ojo (Ajna) y Corona (Sahasrara)",
        element: "Éter y Luz",
        personalitySummary: "Alma altamente intuitiva, con una vibración espiritual elevada y conexión profunda con el propósito interior.",
        layers: [
          { name: "Capa Etérica", description: "Campo físico vital sereno y centrado en la armonía interna." },
          { name: "Capa Emocional", description: "Emociones claras, empatía genuina y ecuanimidad ante los cambios." },
          { name: "Capa Mental", description: "Claridad creativa, inspiración serena y enfoque visionario." },
          { name: "Capa Espiritual", description: "Conexión elevada con la sabiduría interior y alta resonancia armónica." }
        ],
        interpretation: "Tu campo áurico actual muestra una predominancia de tonos violetas e índigos, lo que refleja un momento de gran apertura intuitiva y autodescubrimiento. Tu percepción sutil se encuentra despierta, permitiéndote leer con claridad las intenciones y energías de tu entorno.\n\nEste resplandor también señala una capacidad natural para transmitir calma con tu sola presencia. Dedica instantes diarios al silencio consciente para sostener este equilibrio luminoso.",
        recommendations: [
          "Practica respiración profunda o meditación tranquila durante 10 minutos al despertar.",
          "Rodeate de tonos violetas, índigos o luz cálida natural para fortalecer tu claridad.",
          "Descansa la mente lejos de pantallas antes de dormir para depurar tu campo sutil."
        ]
      },
      {
        primaryColor: "Verde Esmeralda",
        primaryColorHex: "#059669",
        secondaryColor: "Rosa Cuarzo",
        secondaryColorHex: "#db2777",
        auraShape: "Fluido, envolvente y de contornos armoniosos",
        vibrationLevel: "91%",
        chakraDominant: "Corazón (Anahata)",
        element: "Agua y Tierra",
        personalitySummary: "Corazón compasivo, gran capacidad de sanación emocional, afecto genuino y vínculo profundo con la naturaleza.",
        layers: [
          { name: "Capa Etérica", description: "Vitalidad equilibrada en sintonía con los ritmos naturales." },
          { name: "Capa Emocional", description: "Calidez afectiva, perdón y paz en los vínculos cercanos." },
          { name: "Capa Mental", description: "Pensamientos constructivos orientados al bienestar compartido." },
          { name: "Capa Espiritual", description: "Comprensión del afecto y la gratitud como fuerzas equilibradoras." }
        ],
        interpretation: "El verde esmeralda que irradia tu campo energético revela una naturaleza empática y restauradora. Tu centro del corazón vibra en sintonía con la compasión y la sinceridad afectiva, generando espacios de confianza para quienes te rodean.\n\nEsta combinación con matices rosa cuarzo indica generosidad emocional. Recuerda reservar tiempo para nutrirte y recibir el mismo cuidado que ofreces.",
        recommendations: [
          "Camina en espacios verdes o junto a plantas y árboles para renovar tu vitalidad.",
          "Incorpora aromas suaves como lavanda, eucalipto o rosa en tu espacio cotidiano.",
          "Dedica un momento cada mañana a agradecer tres aspectos simples de tu presente."
        ]
      }
    ],
    animal: [
      {
        primaryColor: "Turquesa Sereno",
        primaryColorHex: "#0d9488",
        secondaryColor: "Ámbar Cálido",
        secondaryColorHex: "#f59e0b",
        auraShape: "Protector, ágil y en ondas suaves alrededor del cuerpo",
        vibrationLevel: "93%",
        chakraDominant: "Corazón y Percepción Instintiva",
        element: "Agua y Aire",
        personalitySummary: "Compañero noble y perceptivo, portador de calma protectora y lealtad silenciosa en el hogar.",
        layers: [
          { name: "Capa Etérica", description: "Instinto alerta, agilidad natural y vitalidad armónica." },
          { name: "Capa Emocional", description: "Vínculo afectivo profundo y sensibilidad hacia el ánimo humano." },
          { name: "Capa Mental", description: "Curiosidad serena y atención plena al presente." },
          { name: "Capa Espiritual", description: "Presencia guardiana que armoniza y limpia la energía del espacio." }
        ],
        interpretation: "El campo energético de este animal irradia un tono turquesa cristalino con matices ámbar. Los animales con esta firma vibratoria actúan como verdaderos reguladores emocionales del hogar, absorbiendo tensiones y devolviendo serenidad.\n\nSu aura muestra confianza, curiosidad limpia y una fuerte conexión instintiva con quienes cuida.",
        recommendations: [
          "Bríndale espacios tranquilos con luz natural donde pueda descansar sin ruido excesivo.",
          "Dedica minutos diarios de caricias pausadas para fortalecer el vínculo energético mutuo.",
          "Mantén su entorno limpio y con agua fresca para sostener su vitalidad."
        ]
      }
    ],
    reliquia: [
      {
        primaryColor: "Ámbar Dorado Antiguo",
        primaryColorHex: "#b45309",
        secondaryColor: "Violeta Memoria",
        secondaryColorHex: "#7e22ce",
        auraShape: "Denso, concentrado y con halo de resonancia histórica",
        vibrationLevel: "89%",
        chakraDominant: "Núcleo de Memoria y Corazón Ancestral",
        element: "Tierra y Éter",
        personalitySummary: "Objeto cargado de historia afectiva, custodio de recuerdos significativos y continuidad entre generaciones.",
        layers: [
          { name: "Capa Etérica", description: "Impronta material firme que conserva el tacto y cuidado de quienes la atesoraron." },
          { name: "Capa Emocional", description: "Resonancia de afecto, nostalgia luminosa y momentos compartidos." },
          { name: "Capa Mental", description: "Símbolo de identidad, pertenencia y memoria viva." },
          { name: "Capa Espiritual", description: "Puente simbólico de protección y legado familiar." }
        ],
        interpretation: "Esta reliquia o recuerdo emite un aura cálida en tonos ámbar dorado y violeta suave, característica de piezas que han acompañado momentos importantes. Más allá de su materia, conserva la huella emocional del aprecio y la intención con que fue guardada.\n\nSu vibración transmite arraigo, respeto por la historia personal y una sensación protectora de continuidad.",
        recommendations: [
          "Guárdala en un lugar limpio, cuidado y especial dentro de tu hogar.",
          "Límpiala suavemente con un paño seco o acompáñala con luz natural ocasional para renovar su brillo.",
          "Tómala entre tus manos cuando desees conectar con la gratitud hacia tu historia."
        ]
      }
    ]
  },
  en: {
    persona: [
      {
        primaryColor: "Mystic Violet",
        primaryColorHex: "#7c3aed",
        secondaryColor: "Deep Indigo",
        secondaryColorHex: "#3b82f6",
        auraShape: "Luminous, expansive, and radiating like a serene crown",
        vibrationLevel: "94%",
        chakraDominant: "Third Eye (Ajna) & Crown (Sahasrara)",
        element: "Ether & Light",
        personalitySummary: "Highly intuitive soul carrying an elevated spiritual frequency and a deep connection to inner purpose.",
        layers: [
          { name: "Etheric Layer", description: "Serene physical vitality anchored in quiet inner balance." },
          { name: "Emotional Layer", description: "Clear emotions, genuine empathy, and poise during change." },
          { name: "Mental Layer", description: "Creative clarity, calm inspiration, and visionary focus." },
          { name: "Spiritual Layer", description: "Elevated resonance with inner wisdom and harmonic stillness." }
        ],
        interpretation: "Your current auric field shines predominantly in violet and indigo tones, reflecting a period of intuitive awakening and self-discovery. Your subtle perception is heightened, allowing you to sense the deeper intentions and energies around you.\n\nThis radiance also reveals a natural gift for bringing calm simply by being present. Dedicate a few quiet minutes each day to conscious stillness to sustain this luminous balance.",
        recommendations: [
          "Practice slow breathing or quiet meditation for 10 minutes upon waking.",
          "Surround yourself with violet, indigo, or warm natural daylight to strengthen clarity.",
          "Rest your mind away from screens before sleep to gently clear your subtle field."
        ]
      }
    ],
    animal: [
      {
        primaryColor: "Serene Turquoise",
        primaryColorHex: "#0d9488",
        secondaryColor: "Warm Amber",
        secondaryColorHex: "#f59e0b",
        auraShape: "Protective, agile, flowing in soft waves around the body",
        vibrationLevel: "93%",
        chakraDominant: "Heart & Instinctive Perception",
        element: "Water & Air",
        personalitySummary: "Noble and perceptive companion carrying protective calm and silent loyalty within the home.",
        layers: [
          { name: "Etheric Layer", description: "Alert instinct, natural agility, and harmonious vitality." },
          { name: "Emotional Layer", description: "Deep affectionate bond and sensitivity to human moods." },
          { name: "Mental Layer", description: "Gentle curiosity and full presence in the moment." },
          { name: "Spiritual Layer", description: "Guardian presence that balances and cleanses the energy of the space." }
        ],
        interpretation: "This animal's energy field radiates crystal turquoise with warm amber undertones. Animals with this vibrational signature act as true emotional harmonizers in a home, softening tension and restoring peace.\n\nTheir aura reflects trust, pure curiosity, and a strong instinctive bond with those they watch over.",
        recommendations: [
          "Provide peaceful resting spots with natural sunlight away from excess noise.",
          "Spend a few unhurried minutes offering calm affection to strengthen your mutual bond.",
          "Keep their environment clean with fresh water to support steady vitality."
        ]
      }
    ],
    reliquia: [
      {
        primaryColor: "Ancient Golden Amber",
        primaryColorHex: "#b45309",
        secondaryColor: "Memory Violet",
        secondaryColorHex: "#7e22ce",
        auraShape: "Dense, focused, surrounded by a halo of historical resonance",
        vibrationLevel: "89%",
        chakraDominant: "Memory Core & Ancestral Heart",
        element: "Earth & Ether",
        personalitySummary: "Keepsake steeped in emotional history, guardian of cherished memories and continuity across generations.",
        layers: [
          { name: "Etheric Layer", description: "Steady material imprint preserving the touch and care of those who treasured it." },
          { name: "Emotional Layer", description: "Resonance of affection, luminous nostalgia, and shared moments." },
          { name: "Mental Layer", description: "Symbol of identity, belonging, and living memory." },
          { name: "Spiritual Layer", description: "Symbolic bridge of protection and family heritage." }
        ],
        interpretation: "This heirloom or keepsake emits a warm aura in golden amber and soft violet tones, characteristic of pieces that have accompanied meaningful milestones. Beyond its physical form, it holds the emotional imprint of care and intention.\n\nIts vibration conveys grounding, respect for personal history, and a protective sense of continuity.",
        recommendations: [
          "Keep it in a clean, respectful, and dedicated place within your home.",
          "Gently polish it with a dry cloth or let soft natural light touch it occasionally.",
          "Hold it calmly in your hands whenever you wish to reconnect with gratitude for your roots."
        ]
      }
    ]
  },
  pt: {
    persona: [
      {
        primaryColor: "Violeta Místico",
        primaryColorHex: "#7c3aed",
        secondaryColor: "Índigo Profundo",
        secondaryColorHex: "#3b82f6",
        auraShape: "Luminoso, expansivo e em forma de coroa radiante",
        vibrationLevel: "94%",
        chakraDominant: "Terceiro Olho (Ajna) e Coronário (Sahasrara)",
        element: "Éter e Luz",
        personalitySummary: "Alma altamente intuitiva, com vibração espiritual elevada e conexão profunda com seu propósito interior.",
        layers: [
          { name: "Camada Etérica", description: "Campo físico vital sereno e centrado na harmonia interna." },
          { name: "Camada Emocional", description: "Emoções claras, empatia genuína e equilíbrio diante das mudanças." },
          { name: "Camada Mental", description: "Clareza criativa, inspiração serena e visão ampla." },
          { name: "Camada Espiritual", description: "Conexão elevada com a sabedoria interior e alta ressonância harmônica." }
        ],
        interpretation: "Seu campo áurico atual revela predominância de tons violeta e índigo, refletindo um momento de grande abertura intuitiva e autodescoberta. Sua percepção sutil está desperta, permitindo compreender com clareza as energias ao seu redor.\n\nEsse brilho também indica uma capacidade natural de transmitir serenidade com sua presença. Reserve alguns minutos diários ao silêncio consciente para manter esse equilíbrio luminoso.",
        recommendations: [
          "Pratique respiração profunda ou meditação tranquila por 10 minutos ao despertar.",
          "Cerque-se de tons violeta, índigo ou luz natural suave para fortalecer sua clareza.",
          "Descanse a mente longe de telas antes de dormir para purificar seu campo sutil."
        ]
      }
    ],
    animal: [
      {
        primaryColor: "Turquesa Sereno",
        primaryColorHex: "#0d9488",
        secondaryColor: "Âmbar Cálido",
        secondaryColorHex: "#f59e0b",
        auraShape: "Protetor, ágil e em ondas suaves ao redor do corpo",
        vibrationLevel: "93%",
        chakraDominant: "Coração e Percepção Instintiva",
        element: "Água e Ar",
        personalitySummary: "Companheiro nobre e perceptivo, portador de calma protetora e lealdade silenciosa no lar.",
        layers: [
          { name: "Camada Etérica", description: "Instinto atento, agilidade natural e vitalidade harmônica." },
          { name: "Camada Emocional", description: "Vínculo afetivo profundo e sensibilidade ao estado emocional humano." },
          { name: "Camada Mental", description: "Curiosidade serena e atenção plena ao presente." },
          { name: "Camada Espiritual", description: "Presença guardiã que harmoniza e limpa a energia do ambiente." }
        ],
        interpretation: "O campo energético deste animal irradia um turquesa cristalino com nuances âmbar. Animais com essa assinatura vibracional atuam como verdadeiros reguladores emocionais do lar, suavizando tensões e devolvendo serenidade.\n\nSua aura mostra confiança, curiosidade pura e uma forte ligação instintiva com quem protege.",
        recommendations: [
          "Ofereça espaços tranquilos com luz natural onde possa descansar sem ruídos excessivos.",
          "Dedique minutos diários de carinho pausado para fortalecer o vínculo energético mútuo.",
          "Mantenha o ambiente limpo e com água fresca para sustentar sua vitalidade."
        ]
      }
    ],
    reliquia: [
      {
        primaryColor: "Âmbar Dourado Antigo",
        primaryColorHex: "#b45309",
        secondaryColor: "Violeta Memória",
        secondaryColorHex: "#7e22ce",
        auraShape: "Denso, concentrado e com halo de ressonância histórica",
        vibrationLevel: "89%",
        chakraDominant: "Núcleo de Memória e Coração Ancestral",
        element: "Terra e Éter",
        personalitySummary: "Relíquia carregada de história afetiva, guardiã de lembranças significativas e continuidade entre gerações.",
        layers: [
          { name: "Camada Etérica", description: "Marca material firme que preserva o toque e o cuidado de quem a guardou." },
          { name: "Camada Emocional", description: "Ressonância de afeto, nostalgia luminosa e momentos compartilhados." },
          { name: "Camada Mental", description: "Símbolo de identidade, pertencimento e memória viva." },
          { name: "Camada Espiritual", description: "Ponte simbólica de proteção e legado familiar." }
        ],
        interpretation: "Esta relíquia ou lembrança emite uma aura acolhedora em tons âmbar dourado e violeta suave, característica de peças que acompanharam momentos marcantes. Além de sua matéria, conserva a marca emocional do carinho com que foi guardada.\n\nSua vibração transmite enraizamento, respeito pela história pessoal e proteção contínua.",
        recommendations: [
          "Guarde-a em um local limpo, cuidado e especial dentro do seu lar.",
          "Limpe-a suavemente com um pano seco ou permita luz natural ocasional para renovar seu brilho.",
          "Segure-a entre as mãos quando desejar conectar-se com a gratidão pela sua história."
        ]
      }
    ]
  },
  fr: {
    persona: [
      {
        primaryColor: "Violet Mystique",
        primaryColorHex: "#7c3aed",
        secondaryColor: "Indigo Profond",
        secondaryColorHex: "#3b82f6",
        auraShape: "Lumineux, expansif et rayonnant tel une couronne sereine",
        vibrationLevel: "94%",
        chakraDominant: "Troisième Œil (Ajna) et Couronne (Sahasrara)",
        element: "Éther et Lumière",
        personalitySummary: "Âme hautement intuitive, portée par une vibration spirituelle élevée et un lien profond avec son essence intérieure.",
        layers: [
          { name: "Couche Éthérique", description: "Vitalité physique sereine ancrée dans l'harmonie intérieure." },
          { name: "Couche Émotionnelle", description: "Émotions limpides, empathie sincère et calme face au changement." },
          { name: "Couche Mentale", description: "Clarté créative, inspiration paisible et regard visionnaire." },
          { name: "Couche Spirituelle", description: "Résonance élevée avec la sagesse intérieure et la paix profonde." }
        ],
        interpretation: "Votre champ aurique actuel rayonne principalement de nuances violettes et indigo, reflétant une période d'éveil intuitif et de connaissance de soi. Votre perception subtile est ouverte, vous permettant de ressentir avec justesse les énergies qui vous entourent.\n\nCette lumière révèle aussi une capacité naturelle à apaiser par votre seule présence. Accordez-vous chaque jour quelques instants de silence conscient pour préserver cet équilibre.",
        recommendations: [
          "Pratiquez une respiration lente ou une méditation paisible pendant 10 minutes au réveil.",
          "Entourez-vous de nuances violettes, indigo ou d'une douce lumière naturelle.",
          "Éloignez votre esprit des écrans avant le sommeil pour apaiser votre champ subtil."
        ]
      }
    ],
    animal: [
      {
        primaryColor: "Turquoise Serein",
        primaryColorHex: "#0d9488",
        secondaryColor: "Ambre Chaleureux",
        secondaryColorHex: "#f59e0b",
        auraShape: "Protecteur, agile, en ondes douces autour du corps",
        vibrationLevel: "93%",
        chakraDominant: "Cœur et Perception Instinctive",
        element: "Eau et Air",
        personalitySummary: "Compagnon noble et perceptif, porteur de calme protecteur et de loyauté silencieuse au sein du foyer.",
        layers: [
          { name: "Couche Éthérique", description: "Instinct vif, agilité naturelle et vitalité harmonieuse." },
          { name: "Couche Émotionnelle", description: "Lien affectif profond et grande sensibilité aux émotions humaines." },
          { name: "Couche Mentale", description: "Curiosité paisible et pleine présence à l'instant." },
          { name: "Couche Spirituelle", description: "Présence gardienne qui purifie et équilibre l'énergie du lieu." }
        ],
        interpretation: "Le champ énergétique de cet animal diffuse un turquoise cristallin mêlé d'ambre chaleureux. Les animaux dotés de cette signature vibratoire agissent comme de véritables régulateurs émotionnels du foyer, apaisant les tensions.\n\nSon aura révèle confiance, curiosité pure et un attachement instinctif profond envers ceux qu'il protège.",
        recommendations: [
          "Offrez-lui un coin paisible baigné de lumière naturelle, à l'abri du bruit excessif.",
          "Prenez quelques minutes par jour pour des caresses lentes afin de nourrir votre lien.",
          "Veillez à la propreté de son espace et à de l'eau fraîche pour soutenir sa vitalité."
        ]
      }
    ],
    reliquia: [
      {
        primaryColor: "Ambre Doré Ancien",
        primaryColorHex: "#b45309",
        secondaryColor: "Violet Mémoire",
        secondaryColorHex: "#7e22ce",
        auraShape: "Dense, concentré, entouré d'un halo de résonance historique",
        vibrationLevel: "89%",
        chakraDominant: "Noyau de Mémoire et Cœur Ancestral",
        element: "Terre et Éther",
        personalitySummary: "Relique chargée d'histoire affective, gardienne de souvenirs précieux et de continuité entre les générations.",
        layers: [
          { name: "Couche Éthérique", description: "Empreinte matérielle stable conservant le soin de ceux qui l'ont chérie." },
          { name: "Couche Émotionnelle", description: "Résonance d'affection, douce nostalgie et instants partagés." },
          { name: "Couche Mentale", description: "Symbole d'identité, d'appartenance et de mémoire vivante." },
          { name: "Couche Spirituelle", description: "Lien symbolique de protection et d'héritage familial." }
        ],
        interpretation: "Cette relique ou souvenir dégage une aura chaleureuse aux tons ambre doré et violet doux, propre aux objets témoins de moments essentiels. Au-delà de sa matière, elle préserve l'empreinte émotionnelle de l'attention reçue.\n\nSa vibration transmet enracinement, respect de l'histoire personnelle et continuité protectrice.",
        recommendations: [
          "Conservez-la dans un endroit propre, soigné et particulier de votre foyer.",
          "Essuyez-la délicatement avec un linge sec ou exposez-la brièvement à une lumière douce.",
          "Prenez-la entre vos mains lorsque vous souhaitez vous relier à la gratitude de vos racines."
        ]
      }
    ]
  }
};

function resolveImagePart(image: string | undefined): { inlineData: { mimeType: string; data: string } } | null {
  if (!image) return null;
  if (image.startsWith("data:")) {
    const matches = image.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (matches) {
      return {
        inlineData: {
          mimeType: matches[1],
          data: matches[2],
        },
      };
    }
  }
  if (image.startsWith("/src/assets/")) {
    const safePath = path.resolve(__dirname, "." + image);
    const assetsRoot = path.resolve(__dirname, "src/assets");
    if (safePath.startsWith(assetsRoot) && fs.existsSync(safePath)) {
      const ext = path.extname(safePath).toLowerCase();
      const mimeType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      const data = fs.readFileSync(safePath).toString("base64");
      return {
        inlineData: { mimeType, data },
      };
    }
  }
  if (image.startsWith("/assets/aistudio/")) {
    const safePath = path.resolve(__dirname, "public" + image);
    const assetsRoot = path.resolve(__dirname, "public/assets/aistudio");
    if (safePath.startsWith(assetsRoot) && fs.existsSync(safePath)) {
      const ext = path.extname(safePath).toLowerCase();
      const mimeType = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      const data = fs.readFileSync(safePath).toString("base64");
      return {
        inlineData: { mimeType, data },
      };
    }
  }
  return null;
}

async function startServer() {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(express.json({ limit: "20mb" }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // Dedicated v1beta client for Gemini Text-to-Speech (Charon male solemn Latin voice)
  const ttsAi = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  const welcomeVoiceCacheByLang: Partial<Record<AppLang, Buffer>> = {};
  for (const langCode of ["es", "en", "pt", "fr"] as AppLang[]) {
    try {
      const f = getWelcomeVoiceFile(langCode);
      if (fs.existsSync(f)) {
        welcomeVoiceCacheByLang[langCode] = fs.readFileSync(f);
      }
    } catch {
      // Ignore cache read error
    }
  }

  async function synthesizeSolemnMale(text: string, lang: AppLang): Promise<Buffer | null> {
    const response = await ttsAi.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text,
              speechMetadata: {
                style: TTS_STYLE_BY_LANG[lang],
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Charon" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) return null;
    return Buffer.from(base64Audio, "base64");
  }

  app.get("/api/tts/welcome", async (req, res) => {
    const lang = normalizeLang(req.query.lang);
    try {
      const cached = welcomeVoiceCacheByLang[lang];
      if (cached) {
        res.setHeader("Content-Type", "audio/wav");
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(cached);
      }

      const wavBuffer = await synthesizeSolemnMale(WELCOME_VOICE_TEXT_BY_LANG[lang], lang);
      if (!wavBuffer) {
        return res.status(503).json({ success: false, error: "Audio no disponible." });
      }

      welcomeVoiceCacheByLang[lang] = wavBuffer;
      try {
        fs.writeFileSync(getWelcomeVoiceFile(lang), wavBuffer);
      } catch {
        // Non-fatal in ephemeral containers
      }

      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(wavBuffer);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("Gemini TTS welcome fallback:", msg);
      return res.status(503).json({ success: false, error: "TTS fallback" });
    }
  });

  app.post("/api/tts/speak", async (req, res) => {
    const rawText = typeof req.body?.text === "string" ? req.body.text.trim() : "";
    const lang = normalizeLang(req.body?.lang);
    if (!rawText || rawText.length > 4000) {
      return res.status(400).json({ success: false, error: "Texto inválido para narración." });
    }
    try {
      const wavBuffer = await synthesizeSolemnMale(rawText, lang);
      if (!wavBuffer) {
        return res.status(503).json({ success: false, error: "Audio no disponible." });
      }
      res.setHeader("Content-Type", "audio/wav");
      return res.send(wavBuffer);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("Gemini TTS speak fallback:", msg);
      return res.status(503).json({ success: false, error: "TTS fallback" });
    }
  });

  // Real visitor counter endpoints with session management and live country detection
  app.get("/api/visitors", (_req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.json({
      totalVisits: visitorStats.totalVisits,
      uniqueVisitors: visitorStats.seenIds.length,
      countriesCount: visitorStats.countriesCount || {},
    });
  });

  app.post("/api/visitors/hit", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    const { visitorId, sessionId, excludeVisit, country, timezone, lang } = req.body || {};

    // Creator visits are only excluded if specifically requested
    if (excludeVisit === true) {
      return res.json({
        totalVisits: visitorStats.totalVisits,
        uniqueVisitors: visitorStats.seenIds.length,
        counted: false,
        reason: "creator_excluded",
        countriesCount: visitorStats.countriesCount,
      });
    }

    const assignedCountry = detectCountry(req, country, timezone, lang);
    const now = Date.now();
    const cleanVisitorId = typeof visitorId === "string" && visitorId.length > 0 ? visitorId.slice(0, 128) : "anon";
    const effectiveSessionId = typeof sessionId === "string" && sessionId.length > 0
      ? sessionId
      : `session-${cleanVisitorId}-${Math.floor(now / (1000 * 60))}`;

    if (!visitorStats.seenSessions) visitorStats.seenSessions = {};
    if (!visitorStats.recentVisits) visitorStats.recentVisits = [];
    if (!visitorStats.countriesCount) visitorStats.countriesCount = {};

    let isNewVisitor = false;
    if (cleanVisitorId !== "anon" && !visitorStats.seenIds.includes(cleanVisitorId)) {
      visitorStats.seenIds.push(cleanVisitorId);
      isNewVisitor = true;
      if (visitorStats.seenIds.length > 10000) {
        visitorStats.seenIds = visitorStats.seenIds.slice(-5000);
      }
    }

    const lastSeenTime = visitorStats.seenSessions[effectiveSessionId];
    const isNewSession = !lastSeenTime || (now - lastSeenTime > 60 * 1000);

    if (isNewSession) {
      visitorStats.seenSessions[effectiveSessionId] = now;
      // Clean up older sessions (> 24h)
      const oneDayAgo = now - 24 * 60 * 60 * 1000;
      for (const [sId, time] of Object.entries(visitorStats.seenSessions)) {
        if (time < oneDayAgo) {
          delete visitorStats.seenSessions[sId];
        }
      }

      visitorStats.totalVisits += 1;
      visitorStats.countriesCount[assignedCountry] = (visitorStats.countriesCount[assignedCountry] || 0) + 1;

      visitorStats.recentVisits.unshift({
        id: "vis-" + now + "-" + Math.random().toString(36).slice(2, 6),
        timestamp: new Date().toISOString(),
        country: assignedCountry,
        isNewVisitor,
      });
      if (visitorStats.recentVisits.length > 50) {
        visitorStats.recentVisits = visitorStats.recentVisits.slice(0, 50);
      }

      saveVisitorStats(visitorStats);
      return res.json({
        totalVisits: visitorStats.totalVisits,
        uniqueVisitors: visitorStats.seenIds.length,
        counted: true,
        country: assignedCountry,
      });
    }

    return res.json({
      totalVisits: visitorStats.totalVisits,
      uniqueVisitors: visitorStats.seenIds.length,
      counted: false,
      reason: "already_counted_recently",
      country: assignedCountry,
    });
  });

  // Creator live test hit to verify the counter in real time
  app.post("/api/visitors/test-hit", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    const { country, timezone, lang } = req.body || {};
    const assignedCountry = detectCountry(req, country, timezone, lang);
    const now = Date.now();

    if (!visitorStats.recentVisits) visitorStats.recentVisits = [];
    if (!visitorStats.countriesCount) visitorStats.countriesCount = {};

    visitorStats.totalVisits += 1;
    visitorStats.countriesCount[assignedCountry] = (visitorStats.countriesCount[assignedCountry] || 0) + 1;

    visitorStats.recentVisits.unshift({
      id: "test-" + now,
      timestamp: new Date().toISOString(),
      country: assignedCountry,
      isNewVisitor: false,
    });
    if (visitorStats.recentVisits.length > 50) {
      visitorStats.recentVisits = visitorStats.recentVisits.slice(0, 50);
    }
    saveVisitorStats(visitorStats);

    return res.json({
      success: true,
      totalVisits: visitorStats.totalVisits,
      uniqueVisitors: visitorStats.seenIds.length,
      country: assignedCountry,
      countriesCount: visitorStats.countriesCount,
      recentVisits: visitorStats.recentVisits,
    });
  });

  // Creator calibration endpoint for initial base count
  app.post("/api/creator/calibrate-counter", (req, res) => {
    if (!isCreatorAuthenticated(req)) {
      return res.status(401).json({ success: false, error: "Sesión no autorizada." });
    }
    const newCount = Number(req.body?.newCount);
    if (!Number.isFinite(newCount) || newCount < 1 || newCount > 1000000) {
      return res.status(400).json({ success: false, error: "Número de visitas inválido." });
    }
    visitorStats.totalVisits = Math.floor(newCount);
    saveVisitorStats(visitorStats);
    return res.json({ success: true, totalVisits: visitorStats.totalVisits });
  });

  // Pro Access & Freemium Status
  app.get("/api/pro/status", (req, res) => {
    const visitorId = sanitizeVisitorId(req.query.visitorId);
    const isCreatorSessionValid = isCreatorAuthenticated(req);
    const freeScansUsed = visitorId ? proStore.freeScansByVisitor[visitorId] || 0 : 0;
    const isUnlocked = Boolean(
      isCreatorSessionValid || (visitorId && proStore.unlockedVisitors[visitorId])
    );

    res.json({
      freeScansUsed,
      freeScansLimit: FREE_SCAN_LIMIT,
      isUnlocked,
      creatorPinConfigured: true,
      isCreatorSessionValid,
    });
  });

  // Unlock via PayPal code (AURA27) or Creator-issued Activation Code
  app.post("/api/pro/verify-code", (req, res) => {
    const visitorId = sanitizeVisitorId(req.body?.visitorId);
    const rawCode = typeof req.body?.code === "string" ? req.body.code.trim().toUpperCase() : "";

    if (!visitorId) {
      return res.status(400).json({ success: false, error: "Identificador de sesión inválido." });
    }
    if (rawCode.length < 4 || rawCode.length > 64) {
      return res.status(400).json({ success: false, error: "Ingresa un código de activación válido." });
    }

    if (rawCode === PAYPAL_UNLOCK_CODE || rawCode === "AURA27") {
      proStore.unlockedVisitors[visitorId] = {
        unlockedAt: new Date().toISOString(),
        method: "paypal",
        reference: rawCode,
      };
      saveProStore(proStore);
      return res.json({ success: true, isUnlocked: true });
    }

    const matched = proStore.activationCodes.find(
      (c) => c.code.toUpperCase() === rawCode && (c.multiUse || !c.usedBy)
    );
    if (!matched) {
      return res.status(403).json({
        success: false,
        error: "Código inválido o ya utilizado. Verifica con el creador si necesitas asistencia.",
      });
    }

    if (!matched.multiUse) {
      matched.usedBy = visitorId;
      matched.usedAt = new Date().toISOString();
    }
    proStore.unlockedVisitors[visitorId] = {
      unlockedAt: new Date().toISOString(),
      method: "code",
      reference: matched.code,
    };
    saveProStore(proStore);
    return res.json({ success: true, isUnlocked: true });
  });

  // Unlock by submitting a Mercado Pago or PayPal payment reference
  app.post("/api/pro/submit-claim", (req, res) => {
    const visitorId = sanitizeVisitorId(req.body?.visitorId);
    const method = req.body?.method === "paypal" ? "paypal" : req.body?.method === "mercadopago" ? "mercadopago" : null;
    const reference = typeof req.body?.reference === "string" ? req.body.reference.trim() : "";
    const email = typeof req.body?.email === "string" ? req.body.email.trim().slice(0, 120) : "";

    if (!visitorId || !method) {
      return res.status(400).json({ success: false, error: "Datos de activación incompletos." });
    }
    if (!/^[a-zA-Z0-9._-]{6,64}$/.test(reference)) {
      return res.status(400).json({
        success: false,
        error: "Ingresa un número de operación o comprobante válido (mínimo 6 caracteres alfanuméricos).",
      });
    }

    const normalizedRef = reference.toLowerCase();
    const existingClaim = proStore.paymentClaims.find(
      (c) => c.reference.toLowerCase() === normalizedRef && c.visitorId !== visitorId && c.status === "active"
    );
    if (existingClaim) {
      return res.status(409).json({
        success: false,
        error: "Ese número de comprobante ya fue utilizado en otro dispositivo.",
      });
    }

    const claim: PaymentClaimRecord = {
      id: "claim-" + crypto.randomBytes(6).toString("hex"),
      visitorId,
      method,
      reference,
      email,
      createdAt: new Date().toISOString(),
      status: "active",
    };
    proStore.paymentClaims.unshift(claim);
    if (proStore.paymentClaims.length > 500) {
      proStore.paymentClaims = proStore.paymentClaims.slice(0, 500);
    }

    proStore.unlockedVisitors[visitorId] = {
      unlockedAt: new Date().toISOString(),
      method,
      reference,
    };
    saveProStore(proStore);
    return res.json({ success: true, isUnlocked: true });
  });

  // Creator Setup / Login / Dashboard / Code Generation
  app.post("/api/creator/setup-pin", (req, res) => {
    if (CREATOR_PIN_VALUE || proStore.creatorPinHash) {
      return res.status(409).json({ success: false, error: "El PIN de creador ya fue configurado." });
    }
    const pin = typeof req.body?.pin === "string" ? req.body.pin.trim() : "";
    if (pin.length < 4 || pin.length > 32) {
      return res.status(400).json({ success: false, error: "El PIN debe tener entre 4 y 32 caracteres." });
    }

    proStore.creatorPinHash = hashPin(pin);
    const token = crypto.randomBytes(24).toString("hex");
    proStore.creatorSessions.push(token);
    if (proStore.creatorSessions.length > 20) {
      proStore.creatorSessions = proStore.creatorSessions.slice(-20);
    }
    saveProStore(proStore);
    return res.json({ success: true, creatorToken: token });
  });

  app.post("/api/creator/login", (req, res) => {
    const pin = typeof req.body?.pin === "string" ? req.body.pin.trim() : "";
    if (!pin) {
      return res.status(400).json({ success: false, error: "Ingresa tu PIN de creador." });
    }

    let valid = false;
    const a = Buffer.from(pin);
    const b = Buffer.from(CREATOR_PIN_VALUE);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      valid = true;
    } else if (proStore.creatorPinHash) {
      valid = verifyPinAgainstHash(pin, proStore.creatorPinHash);
    }

    if (!valid) {
      return res.status(401).json({ success: false, error: "PIN incorrecto." });
    }

    const token = crypto.randomBytes(24).toString("hex");
    proStore.creatorSessions.push(token);
    if (proStore.creatorSessions.length > 20) {
      proStore.creatorSessions = proStore.creatorSessions.slice(-20);
    }
    saveProStore(proStore);
    return res.json({ success: true, creatorToken: token });
  });

  app.get("/api/creator/dashboard", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    if (!isCreatorAuthenticated(req)) {
      return res.status(401).json({ success: false, error: "Sesión de creador no autorizada." });
    }
    return res.json({
      success: true,
      masterCodes: {
        creatorPin: CREATOR_PIN_VALUE || "182449",
        paypalUnlock: PAYPAL_UNLOCK_CODE || "AURA27",
      },
      activationCodes: proStore.activationCodes.slice(0, 50),
      paymentClaims: proStore.paymentClaims.slice(0, 50),
      visitorStats: {
        totalVisits: visitorStats.totalVisits,
        uniqueVisitors: visitorStats.seenIds.length,
        countriesCount: visitorStats.countriesCount || {},
        consultationsLog: visitorStats.consultationsLog || [],
        recentVisits: visitorStats.recentVisits || [],
      },
      stats: {
        unlockedCount: Object.keys(proStore.unlockedVisitors).length,
        totalClaims: proStore.paymentClaims.filter((c) => c.status === "active").length,
      },
    });
  });

  app.post("/api/creator/generate-code", (req, res) => {
    if (!isCreatorAuthenticated(req)) {
      return res.status(401).json({ success: false, error: "Sesión de creador no autorizada." });
    }
    const multiUse = Boolean(req.body?.multiUse);
    const partA = crypto.randomBytes(2).toString("hex").toUpperCase();
    const partB = crypto.randomBytes(2).toString("hex").toUpperCase();
    const record: ActivationCodeRecord = {
      code: `AURA-${partA}-${partB}`,
      createdAt: new Date().toISOString(),
      multiUse,
    };
    proStore.activationCodes.unshift(record);
    if (proStore.activationCodes.length > 200) {
      proStore.activationCodes = proStore.activationCodes.slice(0, 200);
    }
    saveProStore(proStore);
    return res.json({ success: true, record });
  });

  app.post("/api/creator/delete-code", (req, res) => {
    if (!isCreatorAuthenticated(req)) {
      return res.status(401).json({ success: false, error: "Sesión de creador no autorizada." });
    }
    const codeToDelete = typeof req.body?.code === "string" ? req.body.code.trim().toUpperCase() : "";
    const index = proStore.activationCodes.findIndex((c) => c.code.toUpperCase() === codeToDelete);
    if (index === -1) {
      return res.status(404).json({ success: false, error: "Código no encontrado." });
    }
    proStore.activationCodes.splice(index, 1);
    saveProStore(proStore);
    return res.json({ success: true });
  });

  app.post("/api/creator/revoke-claim", (req, res) => {
    if (!isCreatorAuthenticated(req)) {
      return res.status(401).json({ success: false, error: "Sesión de creador no autorizada." });
    }
    const claimId = typeof req.body?.claimId === "string" ? req.body.claimId : "";
    const claim = proStore.paymentClaims.find((c) => c.id === claimId);
    if (!claim) {
      return res.status(404).json({ success: false, error: "Comprobante no encontrado." });
    }
    claim.status = "revoked";
    delete proStore.unlockedVisitors[claim.visitorId];
    saveProStore(proStore);
    return res.json({ success: true });
  });

  // API endpoint for aura analysis (with server-side freemium limit check & language support)
  app.post("/api/analyze-aura", async (req, res) => {
    const { image, targetType, subjectName, visitorId: rawVisitorId, lang: rawLang, intention: rawIntention } = req.body || {};
    const lang = normalizeLang(rawLang);
    const intention = typeof rawIntention === "string" ? rawIntention.trim().slice(0, 80) : "";
    const visitorId = sanitizeVisitorId(rawVisitorId);
    const isCreatorSession = isCreatorAuthenticated(req);
    const isUnlocked = Boolean(
      isCreatorSession || (visitorId && proStore.unlockedVisitors[visitorId])
    );
    const currentUsed = visitorId ? proStore.freeScansByVisitor[visitorId] || 0 : 0;

    if (!isUnlocked && currentUsed >= FREE_SCAN_LIMIT) {
      return res.status(402).json({
        success: false,
        code: "PAYWALL_REQUIRED",
        error: "FREE_LIMIT_REACHED",
        freeScansUsed: currentUsed,
        freeScansLimit: FREE_SCAN_LIMIT,
      });
    }

    const normalizedType = targetType === "animal" ? "animal" : targetType === "reliquia" ? "reliquia" : "persona";
    const languageNameMap: Record<AppLang, string> = {
      es: "neutral Latin American Spanish (español neutro)",
      en: "clear, warm English",
      pt: "clear, warm Portuguese (português neutro)",
      fr: "clear, warm French (français)",
    };

    try {
      const imagePart = resolveImagePart(image);

      const promptText = `
Act as a master specialist in aura reading, subtle energy fields, chakras, and color symbolism.
Analyze the provided image of a ${normalizedType === "reliquia" ? "family heirloom or cherished keepsake" : normalizedType} ${subjectName ? `(Name/Description: ${subjectName})` : ""}.
${intention ? `The person's current energetic intention is: "${intention}". Reflect candidly on how their current field aligns with or resists this intention in the interpretation and recommendations.` : ""}
Respond ENTIRELY in ${languageNameMap[lang]}. Every field value in the JSON must be written naturally in ${languageNameMap[lang]}.

IMPORTANT INTERPRETIVE HONESTY RULES:
- Do NOT blindly flatter or sugarcoat every image. Observe the real visual cues: gaze, facial tension or serenity, posture openness or defensiveness, emotional weight, lighting, and overall atmosphere.
- Combine balanced warmth and insight with candid reality whenever needed: if the image conveys stress, guardedness, ego rigidity, emotional exhaustion, hostility, cynicism, turbulence, or heavy stagnant energy, name those shadows, blockages, or frictions honestly (with dignity and precision, never insults).
- Use the FULL energetic spectrum honestly:
  * 78%–96%: Clear, luminous, harmonious, or deeply serene auras (clear violet, emerald, deep sapphire, warm gold, pearlescent white).
  * 56%–77%: Mixed, conflicted, guarded, or overstrained auras showing light alongside friction or fatigue (stormy indigo, muted amber, dusty rose, bronze).
  * 35%–55%: Dense, turbulent, depleted, closed, or shadowed auras when expression or atmosphere reflects sharp tension, bitterness, emotional blockage, or heavy stagnation (smoky gray #4b5563, dark crimson #991b1b, murky olive #4d5d2b, burnt rust #7c2d12, deep slate #334155, shadowed plum #581c87).

Provide a deep, perceptive, detailed aura report in exact JSON format with this structure:
{
  "primaryColor": "Primary aura color name (reflecting true hue/clarity or density)",
  "primaryColorHex": "HEX code matching the primary aura color",
  "secondaryColor": "Secondary aura color name",
  "secondaryColorHex": "Secondary HEX code",
  "auraShape": "Shape, clarity, and density of the energy field (e.g. expansive and luminous, or contracted, jagged, dense, fractured)",
  "vibrationLevel": "Honest energy vibration percentage between 35% and 96% (e.g. 54%, 72%, 91%)",
  "chakraDominant": "Primary activated or blocked chakra/energy center",
  "element": "Associated element",
  "personalitySummary": "Perceptive 2-sentence summary balancing genuine strengths with real emotional/energetic tensions or shadows when present.",
  "layers": [
    { "name": "Layer 1 name (Etheric)", "description": "Detail of physical/material vitality or fatigue..." },
    { "name": "Layer 2 name (Emotional)", "description": "Detail of emotional imprint, openness, or guardedness..." },
    { "name": "Layer 3 name (Mental)", "description": "Detail of mental clarity, rigidity, or restlessness..." },
    { "name": "Layer 4 name (Spiritual)", "description": "Detail of deeper resonance or disconnection..." }
  ],
  "interpretation": "Detailed 2-paragraph interpretation: acknowledge authentic qualities if visible, and speak candidly about any emotional friction, guardedness, dense energy, or imbalances observed.",
  "recommendations": [
    "Direct, practical step 1 to release blockages or ground/strengthen energy",
    "Direct step 2",
    "Direct step 3"
  ]
}
`;

      const contents = imagePart
        ? [imagePart, { text: promptText }]
        : [{ text: promptText }];

      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents,
        config: {
          responseMimeType: "application/json",
          systemInstruction: `You are a perceptive, honest master aura and chakra reader who always responds in ${languageNameMap[lang]}. Your tone is solemn, dignified, balanced, and realistic: appreciative where genuine light exists, yet unafraid to point out dense, turbulent, closed, or conflicted energy when an image reveals it. Never mention AI or technology.`
        }
      });

      const text = response.text || "{}";
      let cleanJson = text.trim();
      if (cleanJson.startsWith("```json")) {
        cleanJson = cleanJson.replace(/^```json\s*/, "").replace(/\s*```$/, "");
      } else if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```\s*/, "").replace(/\s*```$/, "");
      }

      const parsedData = JSON.parse(cleanJson);
      let updatedFreeUsed = currentUsed;
      if (!isUnlocked && visitorId) {
        updatedFreeUsed = currentUsed + 1;
        proStore.freeScansByVisitor[visitorId] = updatedFreeUsed;
        saveProStore(proStore);
      }

      const assignedCountry = detectCountry(req, req.body?.country, req.body?.timezone, lang);

      const consultation: ConsultationRecord = {
        id: "scan-" + Date.now(),
        timestamp: new Date().toISOString(),
        subjectName: subjectName.trim() || normalizedType,
        targetType: normalizedType,
        primaryColor: parsedData.primaryColor || "Desconocido",
        vibrationLevel: parsedData.vibrationLevel || "85%",
        country: assignedCountry,
        lang,
      };
      visitorStats.consultationsLog.unshift(consultation);
      if (visitorStats.consultationsLog.length > 200) {
        visitorStats.consultationsLog = visitorStats.consultationsLog.slice(0, 200);
      }
      saveVisitorStats(visitorStats);

      return res.json({
        success: true,
        data: parsedData,
        freeScansUsed: updatedFreeUsed,
        freeScansLimit: FREE_SCAN_LIMIT,
        isUnlocked,
      });
    } catch (geminiErr: unknown) {
      const msg = geminiErr instanceof Error ? geminiErr.message : String(geminiErr);
      console.warn("Gemini API fallback activated:", msg);
      const langFallback = FALLBACK_BY_LANG[lang] || FALLBACK_BY_LANG.es;
      const pool = langFallback[normalizedType] || langFallback.persona;
      const fallback = pool[Math.floor(Math.random() * pool.length)];
      let updatedFreeUsed = currentUsed;
      if (!isUnlocked && visitorId) {
        updatedFreeUsed = currentUsed + 1;
        proStore.freeScansByVisitor[visitorId] = updatedFreeUsed;
        saveProStore(proStore);
      }

      const assignedCountry = detectCountry(req, req.body?.country, req.body?.timezone, lang);

      const consultation: ConsultationRecord = {
        id: "scan-" + Date.now(),
        timestamp: new Date().toISOString(),
        subjectName: subjectName.trim() || normalizedType,
        targetType: normalizedType,
        primaryColor: (fallback.primaryColor as string) || "Desconocido",
        vibrationLevel: (fallback.vibrationLevel as string) || "85%",
        country: assignedCountry,
        lang,
      };
      visitorStats.consultationsLog.unshift(consultation);
      if (visitorStats.consultationsLog.length > 200) {
        visitorStats.consultationsLog = visitorStats.consultationsLog.slice(0, 200);
      }
      saveVisitorStats(visitorStats);

      return res.json({
        success: true,
        data: fallback,
        freeScansUsed: updatedFreeUsed,
        freeScansLimit: FREE_SCAN_LIMIT,
        isUnlocked,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(Number(port), "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
  });
}

startServer();
