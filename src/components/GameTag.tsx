import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GAMES_CONFIG } from '../constants/games'
import { GameName } from '../types'
import { Colors, Typography } from '../utils'

interface GameTagProps {
  game: GameName
  size?: 'sm' | 'md'
}

const GameTag = React.memo(function GameTag({ game, size = 'md' }: GameTagProps) {
  const bgColor = GAMES_CONFIG[game].color
  const isSmall = size === 'sm'

  return (
    <View style={[styles.chip, { backgroundColor: bgColor }, isSmall && styles.chipSm]}>
      <Text style={[styles.label, isSmall && styles.labelSm]}>
        {game}
      </Text>
    </View>
  )
})

const styles = StyleSheet.create({
  chip: {
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  chipSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    ...Typography.tag,
    color: Colors.text,
  },
  labelSm: {
    fontSize: 9,
  },
})

export default GameTag
