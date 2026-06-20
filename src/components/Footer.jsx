import React from 'react';
import BrandLogo from '@/components/BrandLogo';
import { Link } from 'react-router-dom';
import { SITE } from '@/lib/siteConfig';
import { ASSETS } from '@/lib/assets';

const Footer = () => {
  return (
    <footer className="bg-black border-t border-amber-900/30">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" showText={false} />
            <div className="text-center sm:text-left">
              <p className="text-base font-semibold text-white">{SITE.fullName}</p>
              <p className="text-sm text-gray-400">© {SITE.year}. Wszystkie prawa zastrzeżone.</p>
            </div>
          </div>

          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-400">
            <Link to="/regulamin" className="hover:text-amber-500 transition-colors">Regulamin</Link>
            <Link to="/polityka-prywatnosci" className="hover:text-amber-500 transition-colors">Polityka Prywatności</Link>
          </nav>

          <div className="flex gap-5">
            <a href={SITE.twitchTeamUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-amber-500 transition-colors">
              <img src={ASSETS.twitchIcon} alt="Twitch Icon" className="w-6 h-6" />
              <span className="sr-only">Twitch</span>
            </a>
            <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-amber-500 transition-colors">
              <img src={ASSETS.discordIcon} alt="Discord" className="w-6 h-6" />
              <span className="sr-only">Discord</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
