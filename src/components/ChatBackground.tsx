import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Theme } from '../types';

interface Props {
  theme: Theme;
  energyLevel?: number; // 0 to 1
}

const themeColors: Record<Theme, { bg: string; orb1: string; orb2: string; grid: string }> = {
  dark: { bg: '#0D0D1A', orb1: '#7B2FF7', orb2: '#00F0FF', grid: 'rgba(255,255,255,0.03)' },
  pink: { bg: '#1A0E15', orb1: '#FF7B9E', orb2: '#FFB8C6', grid: 'rgba(255,182,193,0.04)' },
  forest: { bg: '#0D1A12', orb1: '#2FF789', orb2: '#00FFB2', grid: 'rgba(47,247,137,0.03)' },
  ocean: { bg: '#08121C', orb1: '#00A3FF', orb2: '#00FFE0', grid: 'rgba(0,163,255,0.03)' },
  fire: { bg: '#1C0D08', orb1: '#FF4D00', orb2: '#FF9E00', grid: 'rgba(255,77,0,0.03)' },
  midnight: { bg: '#05050A', orb1: '#3D00A3', orb2: '#1A0066', grid: 'rgba(255,255,255,0.02)' },
};

export function ChatBackground({ theme, energyLevel = 0.5 }: Props) {
  const colors = themeColors[theme];
  
  // Create some static random values for orb positions so they don't jump on re-renders,
  // but we can animate them over time
  const orbs = useMemo(() => {
    return Array.from({ length: 4 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      x: (Math.random() - 0.5) * 100,
      y: (Math.random() - 0.5) * 100,
      size: 150 + Math.random() * 200,
      delay: Math.random() * 5,
    }));
  }, []);

  const duration = 20 - (energyLevel * 10); // Faster with more energy

  return (
    <div 
      className="absolute inset-0 overflow-hidden transition-colors duration-1000 z-0"
      style={{ backgroundColor: colors.bg }}
    >
      {/* Grid pattern */}
      <div 
        className="absolute inset-0" 
        style={{
          backgroundImage: `linear-gradient(${colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${colors.grid} 1px, transparent 1px)`,
          backgroundSize: '30px 30px',
          backgroundPosition: 'center center',
          opacity: 0.6
        }}
      />

      {/* Animated Orbs */}
      <div className="absolute inset-0 opacity-40 filter blur-3xl mix-blend-screen overflow-hidden">
        {orbs.map((orb, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: orb.left,
              top: orb.top,
              width: orb.size,
              height: orb.size,
              background: `radial-gradient(circle, ${i % 2 === 0 ? colors.orb1 : colors.orb2} 0%, transparent 70%)`
            }}
            animate={{
              x: [0, orb.x, 0],
              y: [0, orb.y, 0],
            }}
            transition={{
              duration: duration,
              repeat: Infinity,
              ease: "linear",
              delay: orb.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
