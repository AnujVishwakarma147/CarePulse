import React from 'react'
const palette = ['#146C64', '#B45309', '#7C3AED', '#DB2777', '#0EA5E9', '#059669', '#DC2626'];

const colorForName = (name) => {
  if (!name) return palette[0];
  const code = name.charCodeAt(0) + (name.charCodeAt(1) || 0);
  return palette[code % palette.length];
};

const Avatar = ({ name, image, size = 'w-9 h-9', textSize = 'text-sm', className = '' }) => {
  if (image) {
    return (
      <img
        className={`${size} rounded-full object-cover ${className}`}
        src={image}
        alt={name || 'User'}
      />
    );
  }

  const initial = name?.trim()?.[0]?.toUpperCase() || '?';

  return (
    <div
      className={`${size} ${textSize} rounded-full flex items-center justify-center text-white font-medium shrink-0 ${className}`}
      style={{ backgroundColor: colorForName(name) }}
    >
      {initial}
    </div>
  );
};

export default Avatar;