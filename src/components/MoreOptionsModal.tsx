import { Ionicons } from '@expo/vector-icons'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { GAMES } from '../constants'
import { GAMES_CONFIG } from '../constants/games'
import { useUserPreferences } from '../context/UserPreferencesContext'
import { GameName, Video } from '../types'
import { Colors, FontFamily, SIZES } from '../utils'
import GameTag from './GameTag'

type VideoFeedback = 'interested' | 'not-interested' | null

interface MoreOptionsModalProps {
  visible: boolean
  video: Video
  onClose: () => void
  onNotInterested?: () => void
}

export default function MoreOptionsModal({
  visible,
  video,
  onClose,
  onNotInterested,
}: MoreOptionsModalProps) {
  const insets = useSafeAreaInsets()
  const { prefs, updatePrefs } = useUserPreferences()
  const slideAnim = useRef(new Animated.Value(0)).current
  const MODAL_HEIGHT = Dimensions.get('window').height * 0.72
  const [feedback, setFeedback] = useState<VideoFeedback>(null)

  useEffect(() => {
    if (!visible) setFeedback(null)
    Animated.spring(slideAnim, {
      toValue: visible ? 1 : 0,
      useNativeDriver: true,
      damping: 22,
      stiffness: 220,
    }).start()
  }, [visible, slideAnim])

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [MODAL_HEIGHT, 0],
  })

  // ── Actions sur la vidéo ──────────────────────────────────────

  const handleInterested = useCallback(() => {
    setFeedback('interested')
    setTimeout(onClose, 900)
  }, [onClose])

  const handleNotInterested = useCallback(() => {
    setFeedback('not-interested')
    onNotInterested?.()
    setTimeout(onClose, 900)
  }, [onClose, onNotInterested])

  const handleReport = useCallback(() => {
    Alert.alert(
      'Signaler cette vidéo',
      `"${video.title}" de @${video.author.username}`,
      [
        {
          text: 'Contenu inapproprié',
          onPress: onClose,
        },
        {
          text: 'Spam ou arnaque',
          onPress: onClose,
        },
        {
          text: 'Harcèlement',
          onPress: onClose,
        },
        {
          text: 'Autre raison',
          onPress: onClose,
        },
        { text: 'Annuler', style: 'cancel' },
      ],
    )
  }, [video, onClose])

  // ── Paramètres du feed ────────────────────────────────────────

  const toggleAutoScroll = useCallback(
    (v: boolean) => updatePrefs({ autoScroll: v }),
    [updatePrefs],
  )
  const toggleHideSeen = useCallback(
    (v: boolean) => updatePrefs({ hideSeen: v }),
    [updatePrefs],
  )
  const togglePrioritizeNew = useCallback(
    (v: boolean) => updatePrefs({ prioritizeNew: v }),
    [updatePrefs],
  )

  // ── Contenu préféré ───────────────────────────────────────────

  const selectGame = useCallback(
    (game: GameName) => updatePrefs({ favoriteGame: game, favoriteGameEnabled: true }),
    [updatePrefs],
  )

  const handleRemoveFavorite = useCallback(() => {
    Alert.alert(
      'Retirer le contenu préféré',
      'Le feed affichera tous les jeux de manière équilibrée. Vous pouvez sélectionner un jeu à tout moment.',
      [
        {
          text: 'Retirer',
          style: 'destructive',
          onPress: () => updatePrefs({ favoriteGameEnabled: false }),
        },
        { text: 'Annuler', style: 'cancel' },
      ],
    )
  }, [updatePrefs])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <Animated.View
        style={[
          styles.sheet,
          { height: MODAL_HEIGHT, paddingBottom: insets.bottom + SIZES.md },
          { transform: [{ translateY }] },
        ]}
      >
        <View style={styles.handle} />

        <View style={styles.header}>
          <Text style={styles.title}>Options</Text>
          <TouchableOpacity onPress={onClose} hitSlop={12} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* ── Sur cette vidéo ── */}
          <Text style={styles.sectionLabel}>SUR CETTE VIDÉO</Text>

          <ActionRow
            icon="thumbs-up-outline"
            iconColor="#00C853"
            label="Ça m'intéresse"
            sub="Ce clip sera boosté dans votre feed"
            done={feedback === 'interested'}
            doneLabel="Pris en compte ✓"
            doneColor="#00C853"
            onPress={handleInterested}
          />
          <View style={styles.divider} />
          <ActionRow
            icon="thumbs-down-outline"
            iconColor={Colors.textSecondary}
            label="Ça ne m'intéresse pas"
            sub="Moins de clips similaires dans votre feed"
            done={feedback === 'not-interested'}
            doneLabel="On en prend note ✓"
            doneColor={Colors.textSecondary}
            onPress={handleNotInterested}
          />
          <View style={styles.divider} />
          <ActionRow
            icon="flag-outline"
            iconColor="#FF4655"
            label="Signaler"
            sub="Contenu inapproprié, spam, harcèlement…"
            labelColor="#FF4655"
            onPress={handleReport}
          />

          {/* ── Paramètres du feed ── */}
          <Text style={[styles.sectionLabel, { marginTop: SIZES.lg }]}>
            PARAMÈTRES DU FEED
          </Text>

          <ToggleRow
            icon="play-skip-forward-outline"
            iconColor={Colors.primary}
            label="Défilement automatique"
            sub="Passe à la vidéo suivante toutes les 10s"
            value={prefs.autoScroll}
            onValueChange={toggleAutoScroll}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="sparkles-outline"
            iconColor={Colors.accent}
            label="Prioriser les nouveautés"
            sub="Active le bonus +10 pts pour les clips récents"
            value={prefs.prioritizeNew}
            onValueChange={togglePrioritizeNew}
          />
          <View style={styles.divider} />
          <ToggleRow
            icon="eye-off-outline"
            iconColor={Colors.textSecondary}
            label="Masquer les vidéos vues"
            sub="Exclut les clips déjà regardés du feed"
            value={prefs.hideSeen}
            onValueChange={toggleHideSeen}
          />

          {/* ── Gérer le contenu préféré ── */}
          <Text style={[styles.sectionLabel, { marginTop: SIZES.lg }]}>
            GÉRER LE CONTENU PRÉFÉRÉ
          </Text>

          {prefs.favoriteGameEnabled ? (
            <View style={styles.activeGameRow}>
              <Ionicons name="game-controller-outline" size={16} color={Colors.primary} />
              <Text style={styles.activeGameText}>
                Jeu favori actif :{' '}
                <Text style={{ color: GAMES_CONFIG[prefs.favoriteGame].color }}>
                  {prefs.favoriteGame}
                </Text>
              </Text>
            </View>
          ) : (
            <View style={styles.activeGameRow}>
              <Ionicons name="game-controller-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.noGameText}>Aucun jeu favori — feed équilibré</Text>
            </View>
          )}

          <View style={styles.gamesGrid}>
            {GAMES.map((game) => {
              const selected = prefs.favoriteGameEnabled && prefs.favoriteGame === game
              return (
                <TouchableOpacity
                  key={game}
                  onPress={() => selectGame(game)}
                  style={[
                    styles.gameOption,
                    selected && {
                      borderColor: GAMES_CONFIG[game].color,
                      backgroundColor: `${GAMES_CONFIG[game].color}14`,
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <GameTag game={game} size="sm" />
                </TouchableOpacity>
              )
            })}
          </View>

          {prefs.favoriteGameEnabled && (
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={handleRemoveFavorite}
              activeOpacity={0.75}
            >
              <Ionicons name="trash-outline" size={15} color="#FF4655" />
              <Text style={styles.removeBtnText}>Retirer le contenu préféré</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  )
}

// ─── Helpers ─────────────────────────────────────────────────────

function ActionRow({
  icon,
  iconColor,
  label,
  sub,
  labelColor,
  done,
  doneLabel,
  doneColor,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name']
  iconColor: string
  label: string
  sub: string
  labelColor?: string
  done?: boolean
  doneLabel?: string
  doneColor?: string
  onPress: () => void
}) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={done ? 1 : 0.7}
      disabled={done}
    >
      <View style={[styles.iconWrap, { borderColor: `${iconColor}30` }]}>
        <Ionicons
          name={done ? 'checkmark' : icon}
          size={20}
          color={done ? (doneColor ?? iconColor) : iconColor}
        />
      </View>
      <View style={styles.rowTexts}>
        <Text
          style={[
            styles.rowLabel,
            labelColor && { color: labelColor },
            done && { color: doneColor ?? Colors.textSecondary },
          ]}
        >
          {done ? doneLabel : label}
        </Text>
        {!done && <Text style={styles.rowSub}>{sub}</Text>}
      </View>
      {!done && (
        <Ionicons
          name="chevron-forward"
          size={16}
          color={Colors.border}
        />
      )}
    </TouchableOpacity>
  )
}

function ToggleRow({
  icon,
  iconColor,
  label,
  sub,
  value,
  onValueChange,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name']
  iconColor: string
  label: string
  sub: string
  value: boolean
  onValueChange: (v: boolean) => void
}) {
  return (
    <View style={styles.row}>
      <View style={[styles.iconWrap, { borderColor: `${iconColor}30` }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.rowTexts}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.background}
        ios_backgroundColor={Colors.border}
      />
    </View>
  )
}

// ─── Styles ──────────────────────────────────────────────────────

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.card,
    borderTopLeftRadius: SIZES.radius.xl,
    borderTopRightRadius: SIZES.radius.xl,
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: SIZES.md,
    marginBottom: SIZES.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  closeBtn: { padding: SIZES.xs },
  closeBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: SIZES.body,
    color: Colors.textSecondary,
  },
  content: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.sm,
    paddingBottom: SIZES.lg,
  },
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: SIZES.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.md,
    gap: SIZES.md,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: SIZES.radius.sm,
    borderWidth: 1,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTexts: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  rowSub: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
  },
  // Contenu préféré
  activeGameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  activeGameText: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: Colors.text,
  },
  noGameText: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.body,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
    marginBottom: SIZES.md,
  },
  gameOption: {
    borderRadius: SIZES.radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SIZES.sm,
    borderWidth: 1.5,
    borderColor: '#FF455530',
    borderRadius: SIZES.radius.md,
    paddingVertical: SIZES.md,
    backgroundColor: '#FF455508',
  },
  removeBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.body,
    color: '#FF4655',
  },
})
