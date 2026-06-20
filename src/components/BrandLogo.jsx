import React from 'react';
import { Swords } from 'lucide-react';
import { SITE } from '@/lib/siteConfig';

const sizeMap = {
  sm: { box: 'w-10 h-10', icon: 'w-5 h-5', text: 'text-xl' },
  md: { box: 'w-16 h-16', icon: 'w-8 h-8', text: 'text-2xl' },
  lg: { box: 'w-24 h-24', icon: 'w-12 h-12', text: 'text-5xl sm:text-7xl' },
};

const BrandLogo = ({ size = 'sm', showText = true, className = '', glow = false }) => {
  const s = sizeMap[size] ?? sizeMap.sm;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`relative ${s.box} flex items-center justify-center`}>
        {glow && (
          <div className="absolute inset-0 bg-amber-600 blur-2xl opacity-50 rounded-full" />
        )}
        <div className={`relative ${s.box} flex items-center justify-center rounded-full bg-amber-600/15 border border-amber-600/30`}>
          <Swords className={`${s.icon} text-amber-500`} />
        </div>
      </div>
      {showText && (
        <span className={`${s.text} font-bold`}>
          <span className="text-white">{SITE.name}</span>
          <span className="text-amber-500">.{SITE.suffix}</span>
        </span>
      )}
    </div>
  );
};

export default BrandLogo;
