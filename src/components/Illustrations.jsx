import React from 'react'

export function FlowerIcon({className=''}){
  return (
    <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0" stopColor="#ffd6de" />
          <stop offset="1" stopColor="#e6e0ff" />
        </linearGradient>
      </defs>
      <g fill="url(#g1)">
        <circle cx="32" cy="32" r="10" fill="#fff6f8" />
        <path d="M32 10c4 0 6 6 12 6s6-6 12-6-2 10-6 12 6 6 6 12-8 2-12-2-8 8-12 8-6-10-12-12 0-8 4-10 0-12 6-12z" opacity="0.95"/>
      </g>
    </svg>
  )
}

export function MoonIcon({className=''}){
  return (
    <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path fill="#f7e6ff" d="M45 36a14 14 0 1 1-18-18 18 18 0 1 0 18 18z" />
    </svg>
  )
}

export function PadIcon({className=''}){
  return (
    <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <rect x="16" y="20" width="32" height="24" rx="8" ry="8" fill="#fff0f2" stroke="#ffd6de" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="4" fill="#ffd6de" />
    </svg>
  )
}

export default FlowerIcon
