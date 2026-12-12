export const resolveImageUrl = (image) => {
  if (typeof image !== 'string' || !image) return ''
  if (image.startsWith('local:')) return ''
  return image
}
