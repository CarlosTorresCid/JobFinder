import { Injectable } from '@nestjs/common';
import { JobOffer, UserProfile, WorkMode, Seniority } from '@prisma/client';

export interface ScoreResult {
  score: number;
  explanation: ScoreExplanation;
}

export interface ScoreExplanation {
  total: number;
  positives: ScoreFactor[];
  negatives: ScoreFactor[];
  summary: string;
}

export interface ScoreFactor {
  factor: string;
  points: number;
  detail: string;
}

const SENIORITY_RANK: Record<Seniority, number> = {
  TRAINEE: 0,
  JUNIOR: 1,
  MID: 2,
  SENIOR: 3,
  LEAD: 4,
};

@Injectable()
export class ScoringService {
  scoreOffer(offer: JobOffer, profile: UserProfile): ScoreResult {
    const positives: ScoreFactor[] = [];
    const negatives: ScoreFactor[] = [];

    // --- Tech match (max 35 pts) ---
    if (profile.technologies.length > 0 && offer.technologies.length > 0) {
      const profileTech = profile.technologies.map((t) => t.toLowerCase());
      const offerTech = offer.technologies.map((t) => t.toLowerCase());
      const matched = offerTech.filter((t) => profileTech.includes(t));
      const ratio = matched.length / Math.max(offerTech.length, 1);
      const pts = Math.round(ratio * 35);
      if (pts > 0) {
        positives.push({ factor: 'technologies', points: pts, detail: `Tecnologías coincidentes: ${matched.join(', ')}` });
      } else {
        negatives.push({ factor: 'technologies', points: -10, detail: 'Ninguna tecnología coincide con tu perfil' });
      }
    }

    // --- Work mode match (15 pts) ---
    if (offer.mode && profile.desiredModes.length > 0) {
      if (profile.desiredModes.includes(offer.mode)) {
        positives.push({ factor: 'workMode', points: 15, detail: `Modalidad ${offer.mode} coincide con tus preferencias` });
      } else {
        negatives.push({ factor: 'workMode', points: -15, detail: `Modalidad ${offer.mode} no es la que buscas` });
      }
    }

    // --- Seniority match (20 pts) ---
    if (offer.seniority && profile.seniority) {
      const offerRank = SENIORITY_RANK[offer.seniority];
      const profileRank = SENIORITY_RANK[profile.seniority];

      if (offerRank === profileRank) {
        positives.push({ factor: 'seniority', points: 20, detail: `Nivel ${offer.seniority} coincide exactamente con tu perfil` });
      } else if (offerRank === profileRank + 1) {
        positives.push({ factor: 'seniority', points: 10, detail: `Nivel ${offer.seniority} es ligeramente superior a tu perfil` });
      } else if (offerRank > profileRank + 1) {
        negatives.push({ factor: 'seniority', points: -20, detail: `Nivel ${offer.seniority} es demasiado alto para tu perfil (${profile.seniority})` });
      } else {
        positives.push({ factor: 'seniority', points: 5, detail: `Nivel ${offer.seniority} está por debajo de tu perfil` });
      }
    }

    // --- Salary match (15 pts) ---
    if (profile.minSalary && offer.salaryMin) {
      if (offer.salaryMin >= profile.minSalary) {
        positives.push({ factor: 'salary', points: 15, detail: `Salario ${offer.salaryMin}€ cumple tu mínimo de ${profile.minSalary}€` });
      } else {
        negatives.push({ factor: 'salary', points: -15, detail: `Salario ${offer.salaryMin}€ está por debajo de tu mínimo (${profile.minSalary}€)` });
      }
    } else if (!offer.salaryMin) {
      negatives.push({ factor: 'salary', points: -5, detail: 'La oferta no indica salario' });
    }

    // --- Recency (10 pts) ---
    const daysOld = offer.publishedAt
      ? (Date.now() - new Date(offer.publishedAt).getTime()) / (1000 * 60 * 60 * 24)
      : 999;
    if (daysOld <= 3) {
      positives.push({ factor: 'recency', points: 10, detail: 'Oferta publicada hace menos de 3 días' });
    } else if (daysOld <= 7) {
      positives.push({ factor: 'recency', points: 5, detail: 'Oferta publicada esta semana' });
    } else if (daysOld > 30) {
      negatives.push({ factor: 'recency', points: -10, detail: 'Oferta con más de 30 días de antigüedad' });
    }

    // --- Blocked keywords penalty ---
    const desc = `${offer.title} ${offer.description ?? ''}`.toLowerCase();
    const blockedHits = profile.blockedKeywords.filter((kw) => desc.includes(kw.toLowerCase()));
    if (blockedHits.length > 0) {
      negatives.push({ factor: 'blockedKeywords', points: -30, detail: `Contiene palabras bloqueadas: ${blockedHits.join(', ')}` });
    }

    // --- Blocked company penalty ---
    if (profile.blockedCompanies.some((c) => c.toLowerCase() === offer.company.toLowerCase())) {
      negatives.push({ factor: 'blockedCompany', points: -100, detail: `Empresa bloqueada: ${offer.company}` });
    }

    const rawScore = positives.reduce((sum, f) => sum + f.points, 0) +
      negatives.reduce((sum, f) => sum + f.points, 0);
    const score = Math.max(0, Math.min(100, rawScore));

    const topPositive = positives.sort((a, b) => b.points - a.points).slice(0, 3);
    const topNegative = negatives.sort((a, b) => a.points - b.points).slice(0, 2);

    let summary = `Esta oferta tiene un ${score}% de coincidencia`;
    if (topPositive.length > 0) summary += ` porque ${topPositive.map((f) => f.detail.toLowerCase()).join(', ')}`;
    if (topNegative.length > 0) summary += `. Baja puntuación porque ${topNegative.map((f) => f.detail.toLowerCase()).join(', ')}`;
    summary += '.';

    return {
      score,
      explanation: { total: score, positives, negatives, summary },
    };
  }
}
