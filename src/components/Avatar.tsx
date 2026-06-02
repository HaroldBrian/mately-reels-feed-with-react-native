import { Image } from 'expo-image'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Colors } from '../utils'

interface AvatarProps {
  uri?: string
  name: string
  size?: number
}

const Avatar = React.memo(function Avatar({ uri, name, size = 40 }: AvatarProps) {
  const initials = name
    .split('_')
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  }

  const fontSize = size * 0.35

  return (
    <View style={[styles.container, containerStyle]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={[styles.image, containerStyle]}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={[styles.fallback, containerStyle]}>
          <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
        </View>
      )}
    </View>
  )
})

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    borderColor: Colors.primary,
    overflow: 'hidden',
    // Halo sombre qui donne de la profondeur au border
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 6,
    elevation: 8,
  },
  image: {
    flex: 1,
  },
  fallback: {
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: Colors.primary,
    fontWeight: '700',
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
})

export default Avatar
