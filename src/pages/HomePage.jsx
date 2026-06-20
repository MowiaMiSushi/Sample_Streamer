import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Users, Star, Shield, Target, Code, Megaphone, Server, ArrowRight, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import BrandLogo from '@/components/BrandLogo';
import { SITE, siteTitle } from '@/lib/siteConfig';
import { ASSETS } from '@/lib/assets';
import { supabase } from '@/lib/customSupabaseClient';

const HomePage = () => {
  const { user, isPending, isAdmin } = useAuth();

  const [liveStreams, setLiveStreams] = useState([]);
  const [currentStreamIndex, setCurrentStreamIndex] = useState(null);
  const [loadingStreams, setLoadingStreams] = useState(true);

  useEffect(() => {
    const fetchLiveStreams = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-active-streams');
        if (error) {
            console.error("Error invoking get-active-streams:", error);
            throw error;
        }

        if (data?.streams?.length > 0) {
          setLiveStreams(data.streams);
          const randomIndex = Math.floor(Math.random() * data.streams.length);
          setCurrentStreamIndex(randomIndex);
        }
      } catch (err) {
        console.error("Failed to fetch live streams:", err);
      } finally {
        setLoadingStreams(false);
      }
    };

    fetchLiveStreams();
  }, []);

  const handleNextStream = () => {
    if (liveStreams.length <= 1) return;
    
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * liveStreams.length);
    } while (newIndex === currentStreamIndex && liveStreams.length > 1);
    
    setCurrentStreamIndex(newIndex);
  };

  const currentStream = currentStreamIndex !== null ? liveStreams[currentStreamIndex] : null;

  return (
    <>
      <Helmet>
        <title>{siteTitle('Strona Główna')}</title>
        <meta name="description" content={SITE.description} />
      </Helmet>
      
      <div className="min-h-screen bg-black text-white">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 via-black to-black" />
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-20 left-20 w-72 h-72 bg-amber-600 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-amber-800 rounded-full blur-3xl" />
          </div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex justify-center mb-8"
              >
                <BrandLogo size="lg" glow className="justify-center" />
              </motion.div>
              
              <p className="text-xl sm:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto">
                {SITE.tagline} — dołącz do nas i rozwijaj swoją społeczność streamerską!
              </p>

              {user && isPending && !isAdmin && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-yellow-900/30 border border-yellow-600 rounded-lg p-6 max-w-md mx-auto"
                >
                  <p className="text-yellow-400 font-semibold">
                    Twoja prośba o dołączenie oczekuje na zatwierdzenie przez administratora.
                  </p>
                </motion.div>
              )}
              
              {user && user.status === 'approved' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-green-900/30 border border-green-600 rounded-lg p-6 max-w-md mx-auto"
                >
                  <p className="text-green-400 font-semibold">
                    Witaj w społeczności {SITE.fullName}, {user.twitch_display_name}!
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>
        </section>

        {!loadingStreams && (
          <section className="py-16 bg-black relative border-t border-amber-900/20 border-b border-amber-900/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8 text-center">
                <h2 className="text-3xl md:text-4xl font-bold">
                  {currentStream ? (
                    <>
                      W <span className="text-amber-500">{SITE.fullName}</span>{' '}
                      <span className="text-white">{currentStream.user_name}</span>
                    </>
                  ) : (
                    <>
                      Transmisje <span className="text-amber-500">na żywo</span>
                    </>
                  )}
                </h2>
                {currentStream && (
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-600" />
                    </span>
                    <span className="text-amber-500 text-sm font-semibold tracking-wider uppercase">Na żywo</span>
                  </div>
                )}
              </div>

              {currentStream ? (
                <>
                  <div className="relative w-full aspect-video bg-zinc-900 rounded-xl overflow-hidden border border-amber-900/30 shadow-2xl shadow-amber-900/20">
                    <iframe
                      src={`https://player.twitch.tv/?channel=${currentStream.user_login}&parent=${window.location.hostname}&muted=false`}
                      className="absolute top-0 left-0 w-full h-full"
                      allowFullScreen
                      title={`Transmisja ${currentStream.user_name}`}
                    />
                  </div>

                  <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-zinc-900/50 rounded-lg border border-zinc-800">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                      <img
                        src={currentStream.thumbnail_url.replace('{width}', '100').replace('{height}', '100')}
                        alt={currentStream.user_name}
                        className="w-12 h-12 rounded-full border-2 border-amber-600 hidden sm:block"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-white truncate">{currentStream.user_name}</h3>
                        <p className="text-gray-400 text-sm truncate">{currentStream.game_name}</p>
                        <p className="text-gray-500 text-xs mt-1 line-clamp-1">{currentStream.title}</p>
                      </div>
                      <div className="flex items-center gap-2 text-amber-500 font-mono whitespace-nowrap ml-2 px-3 py-1 bg-amber-950/30 rounded border border-amber-900/50">
                        <Users className="w-4 h-4" />
                        <span className="font-bold">{currentStream.viewer_count}</span>
                      </div>
                    </div>

                    {liveStreams.length > 1 && (
                      <Button
                        onClick={handleNextStream}
                        variant="outline"
                        className="w-full md:w-auto border-amber-600 text-amber-500 hover:bg-amber-600 hover:text-white transition-colors whitespace-nowrap"
                      >
                        Następna osoba
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="relative w-full aspect-video bg-zinc-900/60 rounded-xl overflow-hidden border border-dashed border-amber-900/40 flex flex-col items-center justify-center text-center px-6"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-900/10 via-transparent to-transparent pointer-events-none" />
                  <div className="relative z-10 max-w-lg">
                    <div className="mx-auto mb-6 w-20 h-20 rounded-full bg-amber-900/20 border border-amber-900/30 flex items-center justify-center">
                      <Radio className="w-10 h-10 text-amber-500/70" />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-3">
                      Tu pojawią się streamy aktywnych członków
                    </h3>
                    <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
                      Gdy któryś ze streamerów {SITE.fullName} rozpocznie transmisję na Twitchu,
                      jego stream wyświetli się automatycznie w tym miejscu.
                    </p>
                    <p className="text-gray-500 text-xs mt-4">
                      Sprawdź listę członków — może ktoś właśnie jest online.
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
          </section>
        )}

        {loadingStreams && (
          <section className="py-16 bg-black border-t border-amber-900/20">
            <div className="max-w-7xl mx-auto px-4 flex justify-center">
              <div className="w-full aspect-video max-w-4xl bg-zinc-900/50 rounded-xl border border-amber-900/20 animate-pulse" />
            </div>
          </section>
        )}

        <section className="py-24 bg-gradient-to-b from-black to-amber-950/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-4xl font-bold text-center mb-16"
            >
              Dlaczego <span className="text-amber-500">{SITE.fullName}</span>?
            </motion.h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Users,
                  title: 'Społeczność',
                  description: 'Dołącz do grona najlepszych polskich streamerów i rozwijaj się razem z nami.',
                },
                {
                  icon: Star,
                  title: 'Ekskluzywność',
                  description: 'Tylko zweryfikowani i zatwierdzeni członkowie mogą dołączyć do grupy.',
                },
                {
                  icon: Shield,
                  title: 'Wsparcie',
                  description: 'Otrzymaj wsparcie od doświadczonych streamerów i rozwijaj swój kanał.',
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                  className="bg-gradient-to-br from-amber-900/20 to-black border border-amber-900/30 rounded-xl p-8 hover:border-amber-600/50 transition-all duration-300"
                >
                  <feature.icon className="w-12 h-12 text-amber-500 mb-4" />
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-4xl font-bold text-center mb-16"
            >
              Nasze <span className="text-amber-500">Cele</span>
            </motion.h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { icon: Target, title: "Wspólne Projekty", description: "Organizujemy wspólne eventy, turnieje i akcje charytatywne, integrując nasze społeczności." },
                { icon: Megaphone, title: "Wzajemna Promocja", description: "Aktywnie promujemy swoje kanały, organizując raidy i shoutouty, by wspólnie rosnąć w siłę." },
                { icon: Code, title: "Wsparcie Techniczne", description: "Dzielimy się wiedzą na temat sprzętu, oprogramowania i optymalizacji streamów." },
                { icon: Server, title: "Dedykowane Serwery", description: "Udostępniamy prywatne serwery do gier, by wspólnie tworzyć unikalne treści dla naszych widzów." }
              ].map((goal, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                  className="text-center p-6"
                >
                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-amber-900/20 rounded-full border border-amber-900/30">
                      <goal.icon className="w-10 h-10 text-amber-500" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{goal.title}</h3>
                  <p className="text-gray-400">{goal.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-t from-black to-amber-950/20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Jesteś głodny interakcji?
            </h2>
            <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
              Dołącz do naszego serwera Discord, aby być na bieżąco z wydarzeniami, rozmawiać z członkami grupy i stać się częścią naszej społeczności poza streamami!
            </p>
            <a href={SITE.discordUrl} target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-6 text-lg rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                <img src={ASSETS.discordIcon} alt="Discord Logo" className="w-6 h-6 mr-3" />
                Dołącz do nas na Discordzie
              </Button>
            </a>
          </motion.div>
        </section>

        <section className="py-24 bg-black">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-bold mb-8">
                O <span className="text-amber-500">Grupie</span>
              </h2>
              <p className="text-lg text-gray-300 leading-relaxed mb-6">
                {SITE.fullName} to społeczność streamerów, która łączy twórców z całej Polski.
                Nasza grupa to miejsce, gdzie pasja spotyka się z profesjonalizmem.
              </p>
              <p className="text-lg text-gray-300 leading-relaxed">
                Każda prośba o dołączenie jest weryfikowana przez administratorów,
                aby zapewnić najwyższą jakość naszej społeczności.
              </p>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default HomePage;