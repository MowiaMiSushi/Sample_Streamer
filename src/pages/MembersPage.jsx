import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import MemberCard from '@/components/MemberCard';
import { Loader2 } from 'lucide-react';
import { SITE, siteTitle } from '@/lib/siteConfig';
import { withRetry } from '@/lib/supabaseRetry';

const MembersPage = () => {
  const { toast } = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [streamStatus, setStreamStatus] = useState({});

  const fetchMembers = async () => {
    try {
      const { data, error } = await withRetry(() =>
        supabase
          .from('users')
          .select('*')
          .eq('status', 'approved')
          .neq('role', 'admin')
          .order('display_order', { ascending: true })
          .order('twitch_display_name', { ascending: true })
      );

      if (error) throw error;

      setMembers(data || []);
    } catch (error) {
      console.error('Error fetching members:', error);
      toast({
        variant: 'destructive',
        title: 'Błąd',
        description: 'Nie udało się pobrać listy członków.',
      });
    } finally {
      setLoading(false);
    }
  };

  const checkStreamStatus = async () => {
    if (members.length === 0) return;
    try {
      const usernames = members.map((m) => m.twitch_username);

      const { data, error } = await supabase.functions.invoke('check-twitch-streams', {
        body: { usernames },
      });

      if (error) throw error;

      const streams = Array.isArray(data?.streams) ? data.streams : [];
      const statusMap = {};

      streams.forEach((stream) => {
        statusMap[stream.user_login] = {
          isLive: true,
          title: stream.title,
          game: stream.game_name,
          viewers: stream.viewer_count,
          thumbnailUrl: stream.thumbnail_url,
        };
      });

      members.forEach((member) => {
        if (!statusMap[member.twitch_username]) {
          statusMap[member.twitch_username] = { isLive: false };
        }
      });

      setStreamStatus(statusMap);
    } catch (error) {
      console.error('Error checking stream status:', error);
      const offlineMap = {};
      members.forEach((member) => {
        offlineMap[member.twitch_username] = { isLive: false };
      });
      setStreamStatus(offlineMap);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  useEffect(() => {
    if (members.length > 0) {
      checkStreamStatus();
      const interval = setInterval(checkStreamStatus, 60000);
      return () => clearInterval(interval);
    }
  }, [members]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{siteTitle('Członkowie')}</title>
        <meta name="description" content={`Poznaj członków ${SITE.fullName} i sprawdź, kto aktualnie streamuje!`} />
      </Helmet>

      <div className="min-h-screen bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              Nasi <span className="text-amber-500">Członkowie</span>
            </h1>
            <p className="text-gray-400 text-lg">
              {members.length} {members.length === 1 ? 'członek' : 'członków'} w {SITE.fullName}
            </p>
          </motion.div>

          {members.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-400 text-lg">
                Brak zatwierdzonych członków
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {members.map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <MemberCard
                    member={member}
                    streamInfo={streamStatus[member.twitch_username]}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MembersPage;