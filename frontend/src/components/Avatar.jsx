import React, { useEffect, useState } from 'react'

const avatarColors = ['bg-primary', 'bg-amber-700', 'bg-violet-600', 'bg-pink-600', 'bg-sky-500', 'bg-emerald-600', 'bg-red-600'];

const getAvatarText = (name, email) => {
  const label = (name || email || '').trim();
  return label ? label[0].toUpperCase() : '?';
};

const colorClassForName = (name, email) => {
  const label = (name || email || '').trim();
  if (!label) return avatarColors[0];
  const code = label.charCodeAt(0) + (label.charCodeAt(1) || 0);
  return avatarColors[code % avatarColors.length];
};

const Avatar = ({ name, email, image, size = 'w-9 h-9', textSize = 'text-sm', className = '' }) => {
  const candidateImage = typeof image === 'string' ? image.trim() : '';
  const imageSrc = candidateImage.startsWith('local:') ? '' : candidateImage;
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [imageSrc]);

  if (imageSrc && !imageFailed) {
    return (
      <img
        className={`${size} rounded-full object-cover shrink-0 ${className}`}
        src={imageSrc}
        alt={name || 'User'}
        loading="lazy"
        decoding="async"
        onError={() => setImageFailed(true)}
      />
    );
  }

  const initial = getAvatarText(name, email);
  const avatarColor = colorClassForName(name, email);

  return (
    <div
      className={`${size} ${textSize} ${avatarColor} rounded-full flex items-center justify-center text-white font-medium shrink-0 ${className}`}
      title={name || email || 'User'}
    >
      {initial}
    </div>
  );
};

export default Avatar;
