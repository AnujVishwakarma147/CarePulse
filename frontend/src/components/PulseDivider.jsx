import React from 'react'

const PulseDivider = ({ className = '' }) => {
  return (
    <div className={`w-full flex justify-center ${className}`}>
      <svg width="220" height="24" viewBox="0 0 220 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          className="pulse-line"
          d="M0 12H70L82 2L94 22L106 12H140L150 4L160 20L170 12H220"
          stroke="var(--color-primary-light)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export default PulseDivider;