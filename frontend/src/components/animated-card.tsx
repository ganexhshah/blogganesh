'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Card } from '@/components/ui/card'

gsap.registerPlugin(ScrollTrigger)

interface AnimatedCardProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export default function AnimatedCard({ children, className = '', delay = 0 }: AnimatedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    // Initial state - subtle entrance
    gsap.set(card, {
      y: 30,
      opacity: 0
    })

    // Scroll trigger animation - smooth and simple
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        end: 'bottom 10%',
        toggleActions: 'play none none reverse'
      }
    })

    tl.to(card, {
      y: 0,
      opacity: 1,
      duration: 0.6,
      delay: delay,
      ease: 'power2.out'
    })

    // Simple hover animations
    const handleMouseEnter = () => {
      gsap.to(card, {
        y: -5,
        duration: 0.3,
        ease: 'power2.out'
      })
    }

    const handleMouseLeave = () => {
      gsap.to(card, {
        y: 0,
        duration: 0.3,
        ease: 'power2.out'
      })
    }

    card.addEventListener('mouseenter', handleMouseEnter)
    card.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      card.removeEventListener('mouseenter', handleMouseEnter)
      card.removeEventListener('mouseleave', handleMouseLeave)
      ScrollTrigger.getAll().forEach(trigger => trigger.kill())
    }
  }, [delay])

  return (
    <Card 
      ref={cardRef}
      className={`overflow-hidden hover:shadow-lg transition-shadow duration-300 border-0 cursor-pointer ${className}`}
    >
      {children}
    </Card>
  )
}