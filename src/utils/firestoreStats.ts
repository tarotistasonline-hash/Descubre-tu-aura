import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, ADMIN_EMAIL, OperationType, handleFirestoreError } from '../firebase';

export interface SiteStatsData {
  totalVisits: number;
  uniqueVisitors: number;
  countriesCount: Record<string, number>;
}

export interface FirestoreVisitLog {
  id: string;
  timestamp: string;
  country: string;
  isNewVisitor: boolean;
}

export interface FirestoreConsultationLog {
  id: string;
  timestamp: string;
  subjectName: string;
  targetType: string;
  primaryColor: string;
  vibrationLevel: string;
  country: string;
  lang: string;
}

export function detectClientCountry(lang: string): string {
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    if (
      tz.includes('argentina') ||
      tz.includes('buenos_aires') ||
      tz.includes('cordoba') ||
      tz.includes('mendoza') ||
      tz.includes('rosario') ||
      tz.includes('tucuman')
    )
      return 'Argentina';
    if (tz.includes('madrid') || tz.includes('canary') || tz.includes('barcelona') || tz.includes('ceuta'))
      return 'España';
    if (tz.includes('mexico') || tz.includes('cancun') || tz.includes('monterrey') || tz.includes('tijuana'))
      return 'México';
    if (tz.includes('bogota')) return 'Colombia';
    if (tz.includes('santiago')) return 'Chile';
    if (tz.includes('montevideo')) return 'Uruguay';
    if (tz.includes('lima')) return 'Perú';
    if (tz.includes('sao_paulo') || tz.includes('brazil') || tz.includes('rio') || tz.includes('fortaleza'))
      return 'Brasil';
    if (
      tz.includes('new_york') ||
      tz.includes('chicago') ||
      tz.includes('los_angeles') ||
      tz.includes('denver') ||
      tz.includes('phoenix')
    )
      return 'Estados Unidos';
    if (tz.includes('paris')) return 'Francia';
    if (tz.includes('london')) return 'Reino Unido';
    if (tz.includes('berlin')) return 'Alemania';
    if (tz.includes('rome')) return 'Italia';
    if (tz.includes('caracas')) return 'Venezuela';
    if (tz.includes('asuncion')) return 'Paraguay';
    if (tz.includes('la_paz')) return 'Bolivia';
    if (tz.includes('quito') || tz.includes('guayaquil')) return 'Ecuador';
    if (tz.includes('panama')) return 'Panamá';
    if (tz.includes('costa_rica')) return 'Costa Rica';
  } catch {
    // Ignore Intl errors
  }
  const navLang = (typeof navigator !== 'undefined' ? navigator.language : lang || 'es').toLowerCase();
  if (navLang.includes('es-ar')) return 'Argentina';
  if (navLang.includes('es-es')) return 'España';
  if (navLang.includes('es-mx')) return 'México';
  if (navLang.includes('es-co')) return 'Colombia';
  if (navLang.includes('es-cl')) return 'Chile';
  if (navLang.includes('es-uy')) return 'Uruguay';
  if (navLang.includes('es-pe')) return 'Perú';
  if (navLang.startsWith('pt')) return 'Brasil';
  if (navLang.startsWith('fr')) return 'Francia';
  if (navLang.startsWith('en')) return 'Estados Unidos';
  return 'Argentina';
}

function formatFirestoreTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export function subscribeGlobalSiteStats(
  onUpdate: (stats: SiteStatsData) => void
): () => void {
  const path = 'site_stats/global';
  const ref = doc(db, 'site_stats', 'global');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        onUpdate({
          totalVisits: typeof data.totalVisits === 'number' ? data.totalVisits : 1,
          uniqueVisitors: typeof data.uniqueVisitors === 'number' ? data.uniqueVisitors : 0,
          countriesCount:
            data.countriesCount && typeof data.countriesCount === 'object'
              ? (data.countriesCount as Record<string, number>)
              : {},
        });
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function fetchGlobalSiteStats(): Promise<SiteStatsData | null> {
  const path = 'site_stats/global';
  try {
    const snap = await getDoc(doc(db, 'site_stats', 'global'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      totalVisits: typeof data.totalVisits === 'number' ? data.totalVisits : 1,
      uniqueVisitors: typeof data.uniqueVisitors === 'number' ? data.uniqueVisitors : 0,
      countriesCount:
        data.countriesCount && typeof data.countriesCount === 'object'
          ? (data.countriesCount as Record<string, number>)
          : {},
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function recordVisitInFirestore(params: {
  excludeVisit: boolean;
  isNewVisitor: boolean;
  country: string;
  baselineTotalVisits: number;
  baselineUniqueVisitors: number;
  baselineCountries: Record<string, number>;
}): Promise<SiteStatsData | null> {
  const {
    excludeVisit,
    isNewVisitor,
    country,
    baselineTotalVisits,
    baselineUniqueVisitors,
    baselineCountries,
  } = params;
  const statsPath = 'site_stats/global';
  const statsRef = doc(db, 'site_stats', 'global');
  const safeCountry = (country || 'Argentina').trim().slice(0, 64) || 'Argentina';

  try {
    const updated = await runTransaction(db, async (tx) => {
      const snap = await tx.get(statsRef);
      if (!snap.exists()) {
        const seedTotal = Math.max(1, Math.floor(baselineTotalVisits || 12));
        const seedUnique = Math.max(0, Math.floor(baselineUniqueVisitors || 3));
        const seedCountries: Record<string, number> =
          Object.keys(baselineCountries || {}).length > 0
            ? { ...baselineCountries }
            : { [safeCountry]: seedTotal };

        const initialTotal = excludeVisit ? seedTotal : seedTotal + 1;
        const initialUnique = excludeVisit ? seedUnique : seedUnique + (isNewVisitor ? 1 : 0);
        if (!excludeVisit) {
          seedCountries[safeCountry] = (seedCountries[safeCountry] || 0) + 1;
        }

        tx.set(statsRef, {
          totalVisits: initialTotal,
          uniqueVisitors: initialUnique,
          countriesCount: seedCountries,
          updatedAt: serverTimestamp(),
        });

        return {
          totalVisits: initialTotal,
          uniqueVisitors: initialUnique,
          countriesCount: seedCountries,
        };
      }

      const data = snap.data();
      const currentTotal = typeof data.totalVisits === 'number' ? data.totalVisits : 1;
      const currentUnique = typeof data.uniqueVisitors === 'number' ? data.uniqueVisitors : 0;
      const currentCountries: Record<string, number> =
        data.countriesCount && typeof data.countriesCount === 'object'
          ? { ...(data.countriesCount as Record<string, number>) }
          : {};

      if (excludeVisit) {
        return {
          totalVisits: currentTotal,
          uniqueVisitors: currentUnique,
          countriesCount: currentCountries,
        };
      }

      const nextTotal = currentTotal + 1;
      const nextUnique = currentUnique + (isNewVisitor ? 1 : 0);
      currentCountries[safeCountry] = (currentCountries[safeCountry] || 0) + 1;

      tx.update(statsRef, {
        totalVisits: nextTotal,
        uniqueVisitors: nextUnique,
        countriesCount: currentCountries,
        updatedAt: serverTimestamp(),
      });

      return {
        totalVisits: nextTotal,
        uniqueVisitors: nextUnique,
        countriesCount: currentCountries,
      };
    });

    if (!excludeVisit) {
      const visitId = `vis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const visitPath = `visit_logs/${visitId}`;
      try {
        await setDoc(doc(db, 'visit_logs', visitId), {
          country: safeCountry,
          isNewVisitor: Boolean(isNewVisitor),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, visitPath);
      }
    }

    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, statsPath);
  }
}

export async function recordTestHitInFirestore(country: string): Promise<SiteStatsData> {
  return (await recordVisitInFirestore({
    excludeVisit: false,
    isNewVisitor: false,
    country,
    baselineTotalVisits: 12,
    baselineUniqueVisitors: 3,
    baselineCountries: { [country]: 1 },
  }))!;
}

export async function calibrateSiteStatsInFirestore(newCount: number): Promise<void> {
  const path = 'site_stats/global';
  const ref = doc(db, 'site_stats', 'global');
  const safeCount = Math.max(1, Math.min(1000000, Math.floor(newCount)));
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        totalVisits: safeCount,
        uniqueVisitors: 1,
        countriesCount: { Argentina: safeCount },
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      await updateDoc(ref, {
        totalVisits: safeCount,
        uniqueVisitors: typeof data.uniqueVisitors === 'number' ? data.uniqueVisitors : 1,
        countriesCount: data.countriesCount || { Argentina: safeCount },
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordConsultationInFirestore(params: {
  subjectName: string;
  targetType: 'persona' | 'animal' | 'reliquia';
  primaryColor: string;
  vibrationLevel: string;
  country: string;
  lang: 'es' | 'en' | 'pt' | 'fr';
}): Promise<void> {
  const consultationId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `consultation_logs/${consultationId}`;
  try {
    await setDoc(doc(db, 'consultation_logs', consultationId), {
      subjectName: (params.subjectName || params.targetType).trim().slice(0, 80) || 'Persona',
      targetType: params.targetType,
      primaryColor: (params.primaryColor || 'Violeta').trim().slice(0, 60) || 'Violeta',
      vibrationLevel: (params.vibrationLevel || '85%').trim().slice(0, 16) || '85%',
      country: (params.country || 'Argentina').trim().slice(0, 64) || 'Argentina',
      lang: params.lang,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function isVerifiedFirebaseAdmin(): boolean {
  const user = auth.currentUser;
  return Boolean(
    user &&
      user.emailVerified &&
      user.email &&
      user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

export async function fetchAdminLogsFromFirestore(): Promise<{
  recentVisits: FirestoreVisitLog[];
  consultationsLog: FirestoreConsultationLog[];
} | null> {
  if (!isVerifiedFirebaseAdmin()) return null;

  let recentVisits: FirestoreVisitLog[] = [];
  let consultationsLog: FirestoreConsultationLog[] = [];

  try {
    const visitsQ = query(
      collection(db, 'visit_logs'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const visitsSnap = await getDocs(visitsQ);
    recentVisits = visitsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        timestamp: formatFirestoreTimestamp(data.createdAt),
        country: typeof data.country === 'string' ? data.country : 'Argentina',
        isNewVisitor: Boolean(data.isNewVisitor),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'visit_logs');
  }

  try {
    const consultsQ = query(
      collection(db, 'consultation_logs'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const consultsSnap = await getDocs(consultsQ);
    consultationsLog = consultsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        timestamp: formatFirestoreTimestamp(data.createdAt),
        subjectName: typeof data.subjectName === 'string' ? data.subjectName : 'Persona',
        targetType: typeof data.targetType === 'string' ? data.targetType : 'persona',
        primaryColor: typeof data.primaryColor === 'string' ? data.primaryColor : 'Desconocido',
        vibrationLevel: typeof data.vibrationLevel === 'string' ? data.vibrationLevel : '85%',
        country: typeof data.country === 'string' ? data.country : 'Argentina',
        lang: typeof data.lang === 'string' ? data.lang : 'es',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'consultation_logs');
  }

  return { recentVisits, consultationsLog };
}
