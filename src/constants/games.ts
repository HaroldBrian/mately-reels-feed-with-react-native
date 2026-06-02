/**
 * Source unique de vérité pour les jeux.
 * Ajouter un jeu = ajouter une entrée ici uniquement.
 */
export const GAMES_CONFIG = {
  Valorant: {
    color: "#FF4655",
    titles: ["Ace en ranked", "5K clutch final round", "Operator montage"],
  },
  FIFA: {
    color: "#00C853",
    titles: ["But à 90+5", "Skill move compilation", "Division Rivals highlights"],
  },
  "League of Legends": {
    color: "#1E90FF",
    titles: ["Pentakill Challenger", "Baron steal insane", "Support carry game"],
  },
  Fortnite: {
    color: "#7B2FFF",
    titles: ["Zone Wars record", "Build battle insane", "Clutch solo win"],
  },
  "Apex Legends": {
    color: "#FF6B35",
    titles: ["20 kills champion", "Wraith portal outplay", "Ranked Masters push"],
  },
  Minecraft: {
    color: "#5B8C2A",
    titles: ["Speedrun WR attempt", "Mega base timelapse", "Redstone farm op"],
  },
} as const

export type GameName = keyof typeof GAMES_CONFIG
export const GAMES = Object.keys(GAMES_CONFIG) as GameName[]
