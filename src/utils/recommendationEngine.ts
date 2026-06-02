import { Video, UserPrefs } from "../types";

// score détaillé par critère, utilisé dans la UI pour expliquer le résultat
export interface ScoreBreakdown {
  total: number; // note finale
  game: number; // 0 ou 40
  freshness: number; // 0–25
  novelty: number; // 0–10
  unseen: number; // 0–10
  engagement: number; // 0–10
  author: number; // 0–5
}

// les poids et labels de chaque critère, partagés avec la UI
export const SCORE_WEIGHTS = {
  game: {
    max: 40,
    label: "Jeu favori",
    description: "Correspondance exacte avec votre jeu préféré",
  },
  freshness: {
    max: 25,
    label: "Fraîcheur",
    description: "Décroît linéairement sur 72h depuis la publication",
  },
  novelty: {
    max: 10,
    label: "Nouveauté",
    description:
      "Clips récents (+10 pts si « Prioriser les nouveautés » est actif)",
  },
  unseen: {
    max: 10,
    label: "Non vu",
    description: "Contenu que vous n'avez jamais regardé",
  },
  engagement: {
    max: 10,
    label: "Engagement",
    description: "Likes normalisés sur 10 000, pondérés par votre sensibilité",
  },
  author: {
    max: 5,
    label: "Auteur",
    description: "Score qualité du créateur (0–100 → 0–5 pts)",
  },
} as const;

// calcule le détail du score pour une vidéo
// appelé depuis la UI pour afficher l'explication
export function scoreVideoBreakdown(
  video: Video,
  prefs: UserPrefs,
): ScoreBreakdown {
  // +40 si le jeu correspond ET que l'utilisateur a activé un jeu favori
  const game =
    prefs.favoriteGameEnabled && video.game === prefs.favoriteGame ? 40 : 0;

  // décroissance linéaire sur 72h, tombe à 0 passé ce délai
  const hours = (Date.now() - video.publishedAt) / 3_600_000;
  const freshness = Math.round(Math.max(0, 25 * (1 - hours / 72)));

  // bonus nouveauté seulement si l'utilisateur l'a activé dans ses préférences
  const novelty = video.isNew && prefs.prioritizeNew ? 10 : 0;

  // pas de points si la vidéo a déjà été vue
  const unseen = !video.alreadySeen ? 10 : 0;

  // la sensibilité ajuste le multiplicateur entre 0.5× (bas) et 1.5× (haut)
  // quelqu'un à 0 voit moins l'impact des likes, quelqu'un à 100 le ressent fort
  const engagementMultiplier = 0.5 + prefs.engagementSensitivity / 100;
  const engagement = Math.round(
    10 * Math.min(video.likes / 10_000, 1) * engagementMultiplier,
  );

  // score du créateur ramené sur 5 pts
  const author = Math.round(5 * (video.author.score / 100));

  const total = game + freshness + novelty + unseen + engagement + author;

  return { total, game, freshness, novelty, unseen, engagement, author };
}

// juste le total, c'est ce qu'on utilise pour trier le feed
export function scoreVideo(video: Video, prefs: UserPrefs): number {
  return scoreVideoBreakdown(video, prefs).total;
}

// tri par score décroissant, avec option pour cacher les vidéos déjà vues
export function sortFeed(videos: Video[], prefs: UserPrefs): Video[] {
  return [...videos]
    .filter((v) => (prefs.hideSeen ? !v.alreadySeen : true))
    .sort((a, b) => scoreVideo(b, prefs) - scoreVideo(a, prefs));
}
