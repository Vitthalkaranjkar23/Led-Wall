import React, { useEffect } from 'react'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'

const AnimatedCounter = ({ value = 0, prefix = '₹', decimals = 2, className = '' }) => {
  const count = useMotionValue(0)
  const rounded = useTransform(count, (latest) => `${prefix}${Number(latest).toFixed(decimals)}`)

  useEffect(() => {
    const controls = animate(count, Number(value) || 0, {
      duration: 1.2,
      ease: 'easeOut',
    })
    return controls.stop
  }, [value, count])

  return <motion.span className={className}>{rounded}</motion.span>
}

export default AnimatedCounter
