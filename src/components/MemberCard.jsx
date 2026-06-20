import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { ASSETS } from '@/lib/assets';

const SocialLink = ({ href, icon, label }) => {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-amber-500 transition-colors" aria-label={label}>
      {icon}
    </a>
  );
};

const MemberCard = ({ member, streamInfo }) => {
  const isLive = streamInfo?.isLive || false;

  const imageUrl = isLive
    ? streamInfo?.thumbnailUrl?.replace('{width}', '400').replace('{height}', '225')
    : member.twitch_profile_image || ASSETS.defaultAvatar;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-gradient-to-br from-amber-900/20 to-black border border-amber-900/30 rounded-xl overflow-hidden hover:border-amber-600/50 transition-all duration-300 flex flex-col"
    >
      <div className="relative">
        <a href={`https://twitch.tv/${member.twitch_username}`} target="_blank" rel="noopener noreferrer">
          <img
            src={imageUrl}
            alt={member.twitch_display_name}
            className="w-full h-48 object-cover"
          />
        </a>
        <div className="absolute top-3 right-3">
          {isLive ? (
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="bg-amber-600 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"
            >
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
              LIVE
            </motion.div>
          ) : (
            <div className="bg-gray-800 text-gray-400 px-3 py-1 rounded-full text-xs font-bold">
              OFFLINE
            </div>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">{member.twitch_display_name}</h3>
            <p className="text-sm text-gray-400 mb-3">@{member.twitch_username}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-1">
            <SocialLink href={member.discord_url} icon={<img src={ASSETS.discordIcon} alt="Discord" className="w-5 h-5" />} label="Discord" />
            <SocialLink href={member.instagram_url} icon={<img src={ASSETS.instagramIcon} alt="Instagram" className="w-5 h-5" />} label="Instagram" />
            <SocialLink href={member.tiktok_url} icon={<img src={ASSETS.tiktokIcon} alt="TikTok" className="w-5 h-5" />} label="TikTok" />
            <SocialLink href={member.youtube_url} icon={<img src={ASSETS.youtubeIcon} alt="YouTube" className="w-5 h-5" />} label="YouTube" />
          </div>
        </div>

        {isLive && streamInfo && (
          <div className="mb-3 text-sm">
            <p className="text-white font-medium line-clamp-2 mb-1">{streamInfo.title}</p>
            <p className="text-gray-400 text-xs">{streamInfo.game}</p>
            <p className="text-amber-500 text-xs font-semibold mt-1">
              {streamInfo.viewers} widzów
            </p>
          </div>
        )}

        <p className="text-gray-400 text-sm line-clamp-3 flex-grow">{member.about_me}</p>

        <a
          href={`https://twitch.tv/${member.twitch_username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-amber-500 hover:text-amber-400 text-sm font-medium transition-colors"
        >
          Odwiedź kanał
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </motion.div>
  );
};

export default MemberCard;
