import Slider from "@react-native-community/slider";
import React, { useCallback, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CriterionRow from "../components/CriterionRow";
import GameTag from "../components/GameTag";
import ScorePill from "../components/ScorePill";
import SectionCard from "../components/SectionCard";
import ToggleRow from "../components/ToggleRow";
import { GAMES, MOCK_VIDEOS } from "../constants";
import { GAMES_CONFIG } from "../constants/games";
import { useUserPreferences } from "../context/UserPreferencesContext";
import { UserPrefs, Video } from "../types";
import { Colors, FontFamily, SIZES } from "../utils";
import {
  ScoreBreakdown,
  scoreVideoBreakdown,
  sortFeed,
} from "../utils/recommendationEngine";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { prefs, savePrefs } = useUserPreferences();
  const [draft, setDraft] = useState<UserPrefs>({ ...prefs });
  const [saved, setSaved] = useState(false);

  const set = useCallback(
    <K extends keyof UserPrefs>(key: K, value: UserPrefs[K]) => {
      setSaved(false);
      setDraft((d) => ({ ...d, [key]: value }));
    },
    [],
  );

  const handleSave = useCallback(() => {
    savePrefs(draft);
    setSaved(true);
  }, [savePrefs, draft]);

  const top3 = useMemo(() => sortFeed(MOCK_VIDEOS, draft).slice(0, 3), [draft]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SIZES.lg },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.pageTitle}>MES PRÉFÉRENCES</Text>

      <SectionCard title="Jeu favori">
        <Text style={styles.desc}>
          Le jeu sélectionné rapporte +40 pts à chaque clip correspondant.
        </Text>
        <View style={styles.gamesGrid}>
          {GAMES.map((game) => {
            const selected =
              draft.favoriteGameEnabled && draft.favoriteGame === game;
            return (
              <TouchableOpacity
                key={game}
                onPress={() => {
                  set("favoriteGame", game);
                  set("favoriteGameEnabled", true);
                }}
                style={[
                  styles.gameOption,
                  selected && styles.gameOptionSelected,
                  { borderColor: selected ? GAMES_CONFIG[game].color : "transparent" },
                ]}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.gameDot,
                    {
                      backgroundColor: GAMES_CONFIG[game].color,
                      opacity: draft.favoriteGameEnabled ? 1 : 0.4,
                    },
                  ]}
                />
                <GameTag game={game} size="sm" />
              </TouchableOpacity>
            );
          })}
        </View>
      </SectionCard>

      <SectionCard title="Filtres du feed">
        <ToggleRow
          label="Prioriser les nouveautés"
          sub="Active le critère Nouveauté (+10 pts pour les clips récents)"
          value={draft.prioritizeNew}
          onValueChange={(v) => set("prioritizeNew", v)}
        />
        <View style={styles.divider} />
        <ToggleRow
          label="Masquer les vidéos vues"
          sub="Exclut du feed les clips déjà regardés"
          value={draft.hideSeen}
          onValueChange={(v) => set("hideSeen", v)}
        />
        <View style={styles.divider} />
        <ToggleRow
          label="Défilement automatique"
          sub="Passe à la vidéo suivante toutes les 10 secondes"
          value={draft.autoScroll}
          onValueChange={(v) => set("autoScroll", v)}
        />
      </SectionCard>

      <SectionCard title="Sensibilité à l'engagement">
        <View style={styles.sliderRow}>
          <Text style={styles.sliderEdge}>Ignoré</Text>
          <View style={styles.sliderValueBox}>
            <Text style={styles.sliderValue}>{draft.engagementSensitivity}</Text>
            <Text style={styles.sliderUnit}>/100</Text>
          </View>
          <Text style={styles.sliderEdge}>Prioritaire</Text>
        </View>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={100}
          step={1}
          value={draft.engagementSensitivity}
          onValueChange={(v) => set("engagementSensitivity", Math.round(v))}
          minimumTrackTintColor={Colors.primary}
          maximumTrackTintColor={Colors.border}
          thumbTintColor={Colors.primary}
        />
        <Text style={styles.desc}>
          Multiplie le poids des likes entre ×0.5 (ignoré) et ×1.5
          (prioritaire). Les clips viraux remontent dans le feed.
        </Text>
      </SectionCard>

      <SectionCard title="Comment fonctionne l'algorithme ?">
        <Text style={styles.desc}>
          Chaque vidéo reçoit un score sur{" "}
          <Text style={styles.bold}>100 points</Text> selon 6 critères
          indépendants. Le feed est trié du score le plus élevé au plus bas.
        </Text>
        <View style={styles.criteriaList}>
          <CriterionRow
            label="Jeu favori"
            description="Correspondance exacte avec votre jeu sélectionné ci-dessus"
            maxPts={40}
            barColor={Colors.primary}
          />
          <CriterionRow
            label="Fraîcheur"
            description="Décroît de 25 à 0 pts sur les 72h suivant la publication"
            maxPts={25}
            barColor="#5B8CFF"
          />
          <CriterionRow
            label="Nouveauté"
            description={
              draft.prioritizeNew
                ? "Actif : les clips récents gagnent +10 pts"
                : "Inactif : activez « Prioriser les nouveautés » pour l'activer"
            }
            maxPts={10}
            active={draft.prioritizeNew}
            barColor={Colors.accent}
          />
          <CriterionRow
            label="Non vu"
            description="Clips jamais regardés dans ce feed"
            maxPts={10}
            barColor="#00C853"
          />
          <CriterionRow
            label="Engagement"
            description={`Likes normalisés × ${(0.5 + draft.engagementSensitivity / 100).toFixed(2)} (votre multiplicateur actuel)`}
            maxPts={10}
            barColor="#FF6B35"
          />
          <CriterionRow
            label="Auteur"
            description="Score qualité du créateur — plateforme interne (0–100)"
            maxPts={5}
            barColor="#FF4655"
          />
        </View>
        <View style={styles.scoreMaxRow}>
          <Text style={styles.scoreMaxLabel}>SCORE MAXIMUM THÉORIQUE</Text>
          <Text style={styles.scoreMaxValue}>100 pts</Text>
        </View>
      </SectionCard>

      <SectionCard title="Aperçu : votre feed actuel">
        <Text style={styles.desc}>
          Top 3 clips avec vos paramètres
          {saved ? " sauvegardés" : " non encore sauvegardés"}. Se met à jour en
          temps réel.
        </Text>
        <View style={styles.previewList}>
          {top3.map((video, i) => {
            const breakdown = scoreVideoBreakdown(video, draft);
            return (
              <VideoPreviewCard
                key={video.id}
                video={video}
                rank={i + 1}
                breakdown={breakdown}
              />
            );
          })}
        </View>
      </SectionCard>

      <TouchableOpacity
        style={[styles.saveBtn, saved && styles.saveBtnDone]}
        onPress={handleSave}
        activeOpacity={0.85}
      >
        <Text style={styles.saveBtnText}>
          {saved ? "SAUVEGARDÉ" : "SAUVEGARDER"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function VideoPreviewCard({
  video,
  rank,
  breakdown,
}: {
  video: Video;
  rank: number;
  breakdown: ScoreBreakdown;
}) {
  const gameColor = GAMES_CONFIG[video.game].color;

  return (
    <View style={styles.previewCard}>
      <View style={[styles.previewStripe, { backgroundColor: gameColor }]} />
      <View style={styles.previewRankWrap}>
        <Text style={styles.previewRank}>#{rank}</Text>
      </View>
      <View style={styles.previewInfo}>
        <Text style={styles.previewTitle} numberOfLines={1}>
          {video.title}
        </Text>
        <Text style={styles.previewMeta}>@{video.author.username}</Text>
        <View style={styles.previewBreakdown}>
          {breakdown.game > 0 && (
            <ScorePill label="jeu" value={breakdown.game} color={Colors.primary} />
          )}
          {breakdown.freshness > 0 && (
            <ScorePill label="fraîcheur" value={breakdown.freshness} color="#5B8CFF" />
          )}
          {breakdown.novelty > 0 && (
            <ScorePill label="nouveauté" value={breakdown.novelty} color={Colors.accent} />
          )}
          {breakdown.unseen > 0 && (
            <ScorePill label="non vu" value={breakdown.unseen} color="#00C853" />
          )}
        </View>
      </View>
      <View style={styles.previewScoreWrap}>
        <Text style={styles.previewScore}>{breakdown.total}</Text>
        <Text style={styles.previewScoreUnit}>pts</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: SIZES.lg,
    paddingBottom: SIZES["4xl"],
    gap: SIZES.lg,
  },
  pageTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h1,
    color: Colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: SIZES.xs,
  },
  desc: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.body,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bold: {
    fontFamily: FontFamily.bold,
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  gamesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SIZES.sm,
  },
  gameOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: SIZES.xs,
    borderRadius: SIZES.radius.sm,
    borderWidth: 2,
    borderColor: "transparent",
    paddingRight: SIZES.xs,
    paddingVertical: 2,
  },
  gameOptionSelected: {
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  gameDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: SIZES.xs,
  },
  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sliderEdge: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
  },
  sliderValueBox: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  sliderValue: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h2,
    color: Colors.primary,
  },
  sliderUnit: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.caption,
    color: Colors.textSecondary,
  },
  slider: {
    width: "100%",
    height: 36,
    marginVertical: -SIZES.xs,
  },
  criteriaList: {
    gap: SIZES.lg,
  },
  scoreMaxRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: SIZES.md,
    marginTop: SIZES.xs,
  },
  scoreMaxLabel: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  scoreMaxValue: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h3,
    color: Colors.primary,
  },
  previewList: {
    gap: SIZES.sm,
  },
  previewCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: SIZES.radius.md,
    overflow: "hidden",
    minHeight: 72,
  },
  previewStripe: {
    width: 4,
    alignSelf: "stretch",
  },
  previewRankWrap: {
    width: 36,
    alignItems: "center",
  },
  previewRank: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h3,
    color: Colors.textSecondary,
  },
  previewInfo: {
    flex: 1,
    paddingVertical: SIZES.sm,
    paddingRight: SIZES.sm,
    gap: 3,
  },
  previewTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  previewMeta: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
  },
  previewBreakdown: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 3,
  },
  previewScoreWrap: {
    paddingHorizontal: SIZES.md,
    alignItems: "center",
  },
  previewScore: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.h2,
    color: Colors.primary,
  },
  previewScoreUnit: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: SIZES.radius.md,
    paddingVertical: SIZES.md,
    alignItems: "center",
    marginTop: SIZES.xs,
  },
  saveBtnDone: {
    backgroundColor: "#00C853",
  },
  saveBtnText: {
    fontFamily: FontFamily.extraBold,
    fontSize: SIZES.cta,
    color: Colors.background,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
