# Mately Reels Feed — Test technique alternance

Feed vidéo vertical style Reels, adapté à l'univers gaming de [Mately](https://mately.gg).
React Native · Expo · TypeScript.

---

## Lancer le projet

```bash
npm install
npx expo run:android   # build + lancement sur émulateur ou device Android
npx expo run:ios       # ou sur simulateur iOS
```

> Un émulateur Android ou un device physique doit être connecté et reconnu par ADB.
> Le projet utilise `react-native-video` qui nécessite un build natif — Expo Go seul ne suffit pas.

---

## Algorithme de recommandation

Chaque vidéo reçoit un score sur **100 points**, calculé dans `src/utils/recommendationEngine.ts`. Le feed est trié par score décroissant.

| Critère      | Max | Logique                                                              |
| ------------ | --- | -------------------------------------------------------------------- |
| Jeu favori   | 40  | +40 si `video.game === prefs.favoriteGame`                           |
| Fraîcheur    | 25  | Décroissance linéaire sur 72h depuis la publication                  |
| Nouveauté    | 10  | +10 si `video.isNew` et option activée dans les prefs                |
| Non vu       | 10  | +10 si la vidéo n'a jamais été regardée                              |
| Engagement   | 10  | Likes normalisés sur 10 000, pondérés par la sensibilité utilisateur |
| Score auteur | 5   | `author.score / 100 × 5`                                             |

Le paramètre **sensibilité à l'engagement** (réglable dans Settings) applique un multiplicateur entre ×0.5 et ×1.5 sur le critère engagement — ça permet à l'utilisateur de décider s'il veut voir des clips viraux ou non.

L'écran Settings affiche une **prévisualisation live** du top 3 du feed avec le détail du score de chaque vidéo, recalculé à chaque changement de préférence avant même de sauvegarder.

---

## Optimisations de performance

**Liste et rendu**

- `LegendList` ([@legendapp/list](https://legendapp.com/open-source/list/)) remplace `FlatList` — `getFixedItemSize` déclare la hauteur fixe des items sans mesure dynamique, éliminant le layout overhead
- `React.memo` avec comparateur personnalisé sur `VideoItem` et `VideoPlaceholder` — seuls les changements de `video.id`, `isActive`, `shouldPreload` ou `itemHeight` déclenchent un re-render
- `VideoPlaceholder` hors fenêtre de préchargement : une simple thumbnail Mux, aucun player instancié
- Fenêtre de préchargement asymétrique : **5 items en avant, 1 en arrière** (3/1 sur Android) — reflète le comportement réel (on scrolle vers le bas)

**Gestion d'état**

- `useMemo` sur le feed trié — ne recalcule que si `videos` ou `prefs` changent
- `useCallback` sur tous les handlers : `renderItem`, `keyExtractor`, `onViewableItemsChanged`
- `setRenderTrigger` incrémenté dans `onViewableItemsChanged` à la place d'un setState direct dans le scroll handler — évite les re-renders pendant le scroll
- `markAsSeen` différé via `InteractionManager.runAfterInteractions` — ne bloque pas l'animation de scroll

**Vidéo**

- Throttle scroll : 16ms sur iOS (60fps natif), 32ms sur Android (Choreographer)
- `DRAW_DISTANCE` : hauteur × 3 sur iOS, × 2 sur Android — iOS alloue plus de mémoire par player
- `AppState` centralisé dans `useAppState.ts` — pause automatique si l'app passe en arrière-plan
- `decelerationRate: 0.98` pour un snap fluide sans rebond

---

## Vidéos — Mux

Les vidéos sont hébergées sur [Mux](https://www.mux.com), une plateforme d'infrastructure vidéo.

**Ce que j'ai fait :**

1. Créé un compte Mux et accédé au dashboard
2. Uploadé les vidéos gaming directement via l'interface (drag & drop)
3. Récupéré le `playbackId` généré par Mux pour chaque vidéo
4. Stocké ces IDs dans les données mock (`src/constants/mockData.ts`)

**Comment ça fonctionne dans le code :**

```typescript
getMuxHLS(playbackId); // → https://stream.mux.com/{id}.m3u8   (flux HLS)
getMuxThumbnail(playbackId); // → https://image.mux.com/{id}/thumbnail.jpg
getMuxGif(playbackId); // → https://image.mux.com/{id}/animated.gif
```

Le player `react-native-video` lit le `.m3u8` nativement (AVPlayer sur iOS, ExoPlayer sur Android) avec qualité adaptative automatique selon la bande passante. Les thumbnails sont chargées sans stockage séparé grâce à l'API image de Mux.

---

## Ce que j'ai fait au-delà de l'IA

L'IA m'a aidé à structurer et écrire une grande partie du code. Voici ce que j'ai dû faire moi-même pour que ça fonctionne vraiment.

**Analyse de TikTok et Instagram Reels**

Avant de coder, j'ai passé du temps à utiliser et observer TikTok et Instagram Reels en détail pour comprendre ce qui rend ces feeds fluides et addictifs — pas juste les reproduire visuellement.

Ce que j'ai retenu et adapté :

_Preload asymétrique_ — TikTok charge silencieusement les 2-3 prochaines vidéos avant que l'utilisateur ne scrolle. J'ai implémenté `PRELOAD_AHEAD = 5` (iOS) / `3` (Android) contre `PRELOAD_BEHIND = 1` — personne ne scrolle en arrière autant qu'en avant. En dehors de cette fenêtre, `VideoPlaceholder` affiche une simple thumbnail : aucun player monté, aucune requête réseau.

_Direction du scroll_ — j'ai ajouté un `directionRef` pour savoir si l'utilisateur monte ou descend. Quand il remonte, la fenêtre de préchargement se retourne. Ce n'est pas visible dans TikTok mais j'ai remarqué que les vidéos précédentes se rechargent plus vite qu'on ne le pense — ce mécanisme l'explique.

_Lecture de la vidéo active uniquement_ — dans Reels, la vidéo se met en pause dès qu'elle quitte l'écran, pas quand on commence à swiper. J'ai reproduit ça : `paused = !isActive || userPaused || !appIsActive`. `isActive` est booléen, propre, sans ambiguïté.

_Mute global persistant_ — TikTok se souvient que tu as coupé le son sur une vidéo et applique ça à toutes les suivantes. J'ai implémenté `globalMuted` dans `UserPrefs` — un seul tap mute tout le feed jusqu'à ce que tu changes.

_Progression + buffering_ — dans YouTube Shorts et Reels, la barre de progression montre à la fois la partie jouée et la partie bufférisée (deux couleurs). J'ai reproduit les deux couches dans `VideoItem` avec un `PanResponder` pour le scrubbing, un label temps pendant le drag, et tous les états de scrubbing dans des refs pour éviter des closures figées dans le gesture handler.

_UX de pause_ — j'ai observé que dans TikTok l'icône disparaît vite, mais dans Reels elle reste visible. Pour Mately, j'ai choisi de la garder visible en pause (logique gaming, l'utilisateur peut chercher un moment précis) puis de la transparentiser à 35% au bout de 2 secondes pour ne pas gêner la vidéo.

**Débogage**

- **Avertissement Reanimated strict mode** : l'IA avait placé `iconOpacity.value = ...` dans un updater `setState(prev => {...})`. React peut appeler ces fonctions pendant le rendu en concurrent mode, ce que Reanimated strict mode détecte. J'ai identifié la cause, ajouté `userPausedRef` pour lire l'état sans passer par le cycle React, et sorti l'animation du updater.
- **Hauteur du feed sur Android** : `Dimensions.get('window').height` retourne parfois la hauteur avant que la navigation soit rendue, créant un décalage d'un pixel qui cassait le snap. J'ai ajouté un `onLayout` sur le container pour mesurer la hauteur réelle après montage — la liste ne se rend qu'une fois `measuredHeight !== null`.
- **Source vidéo conditionnelle** : passer `source={undefined}` au composant `<Video>` quand l'item est hors fenêtre empêche toute requête réseau, même si le composant est monté. Ce n'est pas documenté clairement — je l'ai découvert en observant les requêtes réseau pendant le scroll.

**Choix personnels**

- Architecture par composants réutilisables avec options (`SectionCard`, `ToggleRow`, `CriterionRow`, `StatCard`, `ScorePill`) — j'ai refactorisé les screens après avoir vu que la logique d'affichage rendait les fichiers illisibles
- `autoScroll` : scroll automatique vers la vidéo suivante toutes les 10s via `listRef.current?.scrollToIndex` — inspiré des stories Instagram, utile pour une démo
- Score badge en overlay sur chaque vidéo (visible en décommentant `<PerformanceMonitor>`) pour valider visuellement l'algorithme en temps réel pendant le développement
- Le multiplicateur de sensibilité `0.5 + sensitivity/100` vient d'un raisonnement simple : à 0, l'engagement compte encore pour moitié (les likes ne sont pas ignorés), à 100 il compte 1.5× (les clips viraux remontent fortement) — une plage plus intuitive qu'un simple 0–1
