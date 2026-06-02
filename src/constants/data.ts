import { Author, Video, Profile, ProfileStat } from "../types";
import { GAMES_CONFIG } from "./games";

export const PROFILE: Profile = {
  id: "u1",
  username: "HaroldDev",
  avatar: "",
  bio: "Gamer, streamer, et passionné de technologie.",
  favoriteGame: "Valorant",
  level: 42,
};

export const PROFILE_STATS: ProfileStat[] = [
  { label: "Clips", value: "12" },
  { label: "Mates", value: "847" },
  { label: "Wins", value: "63%" },
];

// Mux playback IDs réels par jeu
export const MUX_PLAYBACK_IDS = [
  "DS00Spx1CV902MCtPj5WknGlR102V5HFkDe", // [0] fallback
] as const;

const IDS = {
  valorant: [
    "6z1sDCeS003dlYS5EZlpDfW4t5lA6cCU4kRddsojz8qM",
    "02Em202WLQRaSH4ElQ019lb9OFYbVyKSEHESlaPz4TBQqs",
  ],
  fifa: [
    "gwxNOc59hZvenYZI3Oc2LfyajUW8r2f6sFtLhJ01NV7I",
    "H5Q6Tp3PvlN9S8P3ujeFya005VK005IDYviOpTykladGc",
  ],
  league: [
    "018OcckL020265pn02ty8r7O9ThPmbtCsho3xyk8bzX401WQ",
    "hLHYvwzlZmynInsz3fMdNYpZqobSMfF7AWUWDtoQ9Rs",
  ],
  fortnite: [
    "02HWnwJ9Ha3xzgejBt00E00XFigCcvIWjKGLdXS0093oGW8",
    "LwuBxYShpxM7h005iRMqPlEBV2ZAvkz9Zp9C4EZvNgCM",
  ],
  apex: ["FDHQTRlpmFidTwTJpPWt9FU02Fx9BBXFaMivbkzvezGs"],
  minecraft: ["2zdfBwVSswZqrXkwMO1zqPpL7P1YBVDzLnU6MVT2jwQ"],
};

// Auteurs mock

export const AUTHORS: Author[] = [
  { id: "a1", username: "ProGamer_Val", score: 92 },
  { id: "a2", username: "FIFAKing2024", score: 78 },
  { id: "a3", username: "LeagueCarry", score: 85 },
  { id: "a4", username: "FortniteSniper", score: 61 },
  { id: "a5", username: "ApexPredator99", score: 95 },
  { id: "a6", username: "MinecraftBuilder", score: 45 },
];

// Vidéos mock (10 entrées, IDs Mux variés)

const now = Date.now();
const H = 3_600_000; // 1 heure en ms
const T = GAMES_CONFIG; // alias court pour les titres

export const MOCK_VIDEOS: Video[] = [
  {
    id: "v1",
    playbackId: IDS.valorant[0],
    title: T.Valorant.titles[0],
    description:
      "Full ace en ranked Immortal 3 — round 29, 4v5, clutch à couper le souffle. Operator sur Haven A-site.",
    game: "Valorant",
    author: AUTHORS[0],
    likes: 8420,
    comments: 312,
    publishedAt: now - 2 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v2",
    playbackId: IDS.apex[0],
    title: T["Apex Legends"].titles[0],
    description:
      "20 kills en solo squad avec Wraith, Kings Canyon ranked Masters. Portal escape + 3K finisher.",
    game: "Apex Legends",
    author: AUTHORS[4],
    likes: 12300,
    comments: 540,
    publishedAt: now - 5 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v3",
    playbackId: IDS.league[0],
    title: T["League of Legends"].titles[0],
    description:
      "Pentakill en Challenger avec Katarina mid — flash + Zhonya combo sur toute l'équipe adverse.",
    game: "League of Legends",
    author: AUTHORS[2],
    likes: 5600,
    comments: 201,
    publishedAt: now - 14 * H,
    alreadySeen: true,
    isNew: false,
  },
  {
    id: "v4",
    playbackId: IDS.fifa[0],
    title: T.FIFA.titles[0],
    description:
      "But en lucarne à 90+5 en Division Rivals, 0-1, tir de 35m avec Mbappé. Le stade explose.",
    game: "FIFA",
    author: AUTHORS[1],
    likes: 3200,
    comments: 98,
    publishedAt: now - 30 * H,
    alreadySeen: false,
    isNew: false,
  },
  {
    id: "v5",
    playbackId: IDS.fortnite[0],
    title: T.Fortnite.titles[0],
    description:
      "Zone Wars record personnel : 14 élim en moins de 3 minutes. Box fight 1v1 imbattable.",
    game: "Fortnite",
    author: AUTHORS[3],
    likes: 7800,
    comments: 430,
    publishedAt: now - 1 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v6",
    playbackId: IDS.valorant[1],
    title: T.Valorant.titles[1],
    description:
      "Operator montage ranked : 12 one-taps en une seule partie. Peak-shot sur Breeze et Icebox.",
    game: "Valorant",
    author: AUTHORS[0],
    likes: 9100,
    comments: 367,
    publishedAt: now - 48 * H,
    alreadySeen: true,
    isNew: false,
  },
  {
    id: "v7",
    playbackId: IDS.minecraft[0],
    title: T.Minecraft.titles[0],
    description:
      "Tentative de speedrun WR — any% 1.21, portail end en 7m42s. PB personnel battu de 23 secondes !",
    game: "Minecraft",
    author: AUTHORS[5],
    likes: 1500,
    comments: 67,
    publishedAt: now - 60 * H,
    alreadySeen: false,
    isNew: false,
  },
  {
    id: "v8",
    playbackId: IDS.apex[0],
    title: T["Apex Legends"].titles[1],
    description:
      "Portal outplay en finale ranked — Wraith TP sous le nez du 3rd party pour le champion.",
    game: "Apex Legends",
    author: AUTHORS[4],
    likes: 6400,
    comments: 290,
    publishedAt: now - 8 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v9",
    playbackId: IDS.league[1],
    title: T["League of Legends"].titles[1],
    description:
      "Baron steal insane avec Smite à 1 PV — jungle gap. L'équipe adverse en rage quit.",
    game: "League of Legends",
    author: AUTHORS[2],
    likes: 4100,
    comments: 155,
    publishedAt: now - 20 * H,
    alreadySeen: false,
    isNew: false,
  },
  {
    id: "v10",
    playbackId: IDS.fifa[1],
    title: T.FIFA.titles[1],
    description:
      "Compilation skill moves Division 1 — elastico, la croqueta et roulette pour humilier le défenseur.",
    game: "FIFA",
    author: AUTHORS[1],
    likes: 2800,
    comments: 112,
    publishedAt: now - 3 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v11",
    playbackId: IDS.valorant[0],
    title: T.Valorant.titles[2],
    description:
      "Operator montage full ranked — 15 one-taps sur Icebox et Pearl. Rotation parfaite sur A-site.",
    game: "Valorant",
    author: AUTHORS[0],
    likes: 11200,
    comments: 489,
    publishedAt: now - 1 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v12",
    playbackId: IDS.fortnite[1],
    title: T.Fortnite.titles[1],
    description:
      "Build battle insane en 1v1 — 200 niveaux de box fight, fin en double ramp rush. Adversaire dévasté.",
    game: "Fortnite",
    author: AUTHORS[3],
    likes: 9300,
    comments: 601,
    publishedAt: now - 4 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v13",
    playbackId: IDS.apex[0],
    title: T["Apex Legends"].titles[2],
    description:
      "Push Masters solo queue sur Storm Point — 3 partis consécutifs avec 10+ kills. Ranked montage.",
    game: "Apex Legends",
    author: AUTHORS[4],
    likes: 7600,
    comments: 320,
    publishedAt: now - 6 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v14",
    playbackId: IDS.league[0],
    title: T["League of Legends"].titles[2],
    description:
      "Support carry en Platinum — Thresh hook + lantern combo, 3 sauvetages en 10 secondes. BOT gap.",
    game: "League of Legends",
    author: AUTHORS[2],
    likes: 3900,
    comments: 178,
    publishedAt: now - 18 * H,
    alreadySeen: false,
    isNew: false,
  },
  {
    id: "v15",
    playbackId: IDS.minecraft[0],
    title: T.Minecraft.titles[1],
    description:
      "Mega base underground construite en 3 semaines — timelapse complet, 40 000 blocs posés à la main.",
    game: "Minecraft",
    author: AUTHORS[5],
    likes: 2100,
    comments: 95,
    publishedAt: now - 50 * H,
    alreadySeen: false,
    isNew: false,
  },
  {
    id: "v16",
    playbackId: IDS.fifa[0],
    title: T.FIFA.titles[2],
    description:
      "Highlights Division Rivals Week 12 — 8 buts en 2 matchs, toutes les finitions dans le top angle.",
    game: "FIFA",
    author: AUTHORS[1],
    likes: 4400,
    comments: 203,
    publishedAt: now - 10 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v17",
    playbackId: IDS.valorant[1],
    title: T.Valorant.titles[0],
    description:
      "5K clutch round final, Radiant ranked — 1v5 sur Split B-site avec Jett. Dash + Judge combo.",
    game: "Valorant",
    author: AUTHORS[0],
    likes: 15400,
    comments: 780,
    publishedAt: now - 30 * H,
    alreadySeen: true,
    isNew: false,
  },
  {
    id: "v18",
    playbackId: IDS.fortnite[0],
    title: T.Fortnite.titles[2],
    description:
      "Clutch solo win final 10 — 6 kills en zone, edit pace insane pour finish le dernier adversaire.",
    game: "Fortnite",
    author: AUTHORS[3],
    likes: 6700,
    comments: 344,
    publishedAt: now - 7 * H,
    alreadySeen: false,
    isNew: true,
  },
  {
    id: "v19",
    playbackId: IDS.minecraft[0],
    title: T.Minecraft.titles[2],
    description:
      "Farm redstone automatique qui produit 100 000 items/heure — tutorial complet avec schématic.",
    game: "Minecraft",
    author: AUTHORS[5],
    likes: 3300,
    comments: 141,
    publishedAt: now - 40 * H,
    alreadySeen: false,
    isNew: false,
  },
  {
    id: "v20",
    playbackId: IDS.apex[0],
    title: T["Apex Legends"].titles[0],
    description:
      "20 kills champion squad — Bangalore smoke + Bloodhound scan combo. Meilleure game de la saison.",
    game: "Apex Legends",
    author: AUTHORS[4],
    likes: 18200,
    comments: 920,
    publishedAt: now - 2 * H,
    alreadySeen: false,
    isNew: true,
  },
];
