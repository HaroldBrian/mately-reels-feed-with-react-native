const MUX_STREAM_BASE = 'https://stream.mux.com'
const MUX_IMAGE_BASE = 'https://image.mux.com'

export const getMuxHLS = (playbackId: string): string =>
  `${MUX_STREAM_BASE}/${playbackId}.m3u8`

export const getMuxThumbnail = (playbackId: string, time = 0): string =>
  `${MUX_IMAGE_BASE}/${playbackId}/thumbnail.jpg?time=${time}`

export const getMuxGif = (playbackId: string): string =>
  `${MUX_IMAGE_BASE}/${playbackId}/animated.gif`
