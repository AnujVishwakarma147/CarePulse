import { useEffect, useState } from 'react'
import { resolveImageUrl } from '../utils/resolveImageUrl'

const Avatar = ({ src, name = 'User', className = 'h-10 w-10' }) => {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = resolveImageUrl(src)

  useEffect(() => setImageFailed(false), [imageUrl])

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || 'U'

  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-bg-tint font-semibold text-primary ring-2 ring-white shadow-sm ${className}`}>
      {imageUrl && !imageFailed
        ? <img src={imageUrl} alt={name} loading='lazy' decoding='async' className='h-full w-full object-cover' onError={() => setImageFailed(true)} />
        : <span aria-label={name}>{initials}</span>}
    </span>
  )
}

export default Avatar
