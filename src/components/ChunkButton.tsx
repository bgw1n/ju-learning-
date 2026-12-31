import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: 'gold' | 'green' | 'blue' | 'pink' | 'ghost' | 'calm'
  children: ReactNode
}

const TONES: Record<string, string> = {
  gold: 'bg-[#f5c542] text-[#3a2a00]',
  green: 'bg-[#3ecf6a] text-[#083016]',
  blue: 'bg-[#4aa3ff] text-white',
  pink: 'bg-[#ff6aa2] text-white',
  ghost: 'bg-white/90 text-[#1d2433]',
  calm: 'bg-[#2f6fed] text-white',
}

export function ChunkButton({ tone = 'gold', className = '', children, ...rest }: Props) {
  return (
    <button className={`chunk ${TONES[tone]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
