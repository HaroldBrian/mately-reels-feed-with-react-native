import React, { useCallback, useEffect, useRef } from 'react'
import {
  Animated,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Avatar from './Avatar'
import { Colors, FontFamily, SIZES, Typography } from '../utils'

interface Comment {
  id: string
  username: string
  text: string
  likes: number
  timeAgo: string
}

const MOCK_COMMENTS: Comment[] = [
  { id: 'c1', username: 'ProGamer_Val', text: 'Incroyable ce clip 🔥 t\'es trop fort', likes: 245, timeAgo: '2h' },
  { id: 'c2', username: 'FIFAKing2024', text: 'Comment tu fais ça ?? Explique moi s\'il te plait', likes: 89, timeAgo: '3h' },
  { id: 'c3', username: 'LeagueCarry', text: 'GG WP, t\'es trop fort frère bien joué', likes: 156, timeAgo: '5h' },
  { id: 'c4', username: 'FortniteSniper', text: 'J\'ai regardé 10 fois je comprends toujours pas 😭', likes: 320, timeAgo: '6h' },
  { id: 'c5', username: 'ApexPredator99', text: 'Bro tu joues depuis combien de temps ?', likes: 44, timeAgo: '8h' },
  { id: 'c6', username: 'MinecraftBuilder', text: 'Top ce clip, bien mérité le follow', likes: 12, timeAgo: '10h' },
  { id: 'c7', username: 'GamerPro88', text: 'Les mains de dieu 👐 respect', likes: 198, timeAgo: '12h' },
  { id: 'c8', username: 'eSportsFan', text: 'Clip du siècle, pas touche', likes: 87, timeAgo: '1j' },
  { id: 'c9', username: 'StreamerXL', text: 'Je te clip bientôt mdr, trop fort', likes: 63, timeAgo: '1j' },
  { id: 'c10', username: 'NightGamer', text: 'Abonné direct, ce niveau c\'est ouf', likes: 29, timeAgo: '2j' },
]

interface CommentsModalProps {
  visible: boolean
  commentsCount: number
  onClose: () => void
}

export default function CommentsModal({ visible, commentsCount, onClose }: CommentsModalProps) {
  const insets = useSafeAreaInsets()
  const slideAnim = useRef(new Animated.Value(0)).current
  const MODAL_HEIGHT = Dimensions.get('window').height * 0.72

  useEffect(() => {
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

  const renderComment = useCallback(({ item }: { item: Comment }) => (
    <View style={styles.commentRow}>
      <Avatar name={item.username} size={36} />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUsername}>@{item.username}</Text>
          <Text style={styles.commentTime}>{item.timeAgo}</Text>
        </View>
        <Text style={styles.commentText}>{item.text}</Text>
        <View style={styles.commentLikeRow}>
          <Text style={styles.commentLikes}>♥ {item.likes}</Text>
        </View>
      </View>
    </View>
  ), [])

  const keyExtractor = useCallback((item: Comment) => item.id, [])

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
          <Text style={styles.title}>{commentsCount} commentaires</Text>
          <TouchableOpacity onPress={onClose} hitSlop={12} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={MOCK_COMMENTS}
          renderItem={renderComment}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </Animated.View>
    </Modal>
  )
}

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
  closeBtn: {
    padding: SIZES.xs,
  },
  closeBtnText: {
    fontFamily: FontFamily.medium,
    fontSize: SIZES.body,
    color: Colors.textSecondary,
  },
  list: {
    paddingHorizontal: SIZES.lg,
    paddingTop: SIZES.sm,
    gap: SIZES.lg,
    paddingBottom: SIZES.lg,
  },
  commentRow: {
    flexDirection: 'row',
    gap: SIZES.md,
    alignItems: 'flex-start',
  },
  commentContent: {
    flex: 1,
    gap: SIZES.xs,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commentUsername: {
    fontFamily: FontFamily.semiBold,
    fontSize: SIZES.caption,
    color: Colors.text,
  },
  commentTime: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
  },
  commentText: {
    fontFamily: FontFamily.regular,
    fontSize: SIZES.body,
    color: Colors.text,
    lineHeight: 20,
  },
  commentLikeRow: {
    flexDirection: 'row',
  },
  commentLikes: {
    fontFamily: FontFamily.medium,
    fontSize: SIZES.tag,
    color: Colors.textSecondary,
  },
})
