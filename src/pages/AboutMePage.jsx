import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { Loader2, Save } from 'lucide-react';
import { SITE, siteTitle } from '@/lib/siteConfig';

const AboutMePage = () => {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    about_me: '',
    discord_url: '',
    instagram_url: '',
    tiktok_url: '',
    youtube_url: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        about_me: user.about_me || '',
        discord_url: user.discord_url || '',
        instagram_url: user.instagram_url || '',
        tiktok_url: user.tiktok_url || '',
        youtube_url: user.youtube_url || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('users')
        .update({
          about_me: formData.about_me,
          discord_url: formData.discord_url,
          instagram_url: formData.instagram_url,
          tiktok_url: formData.tiktok_url,
          youtube_url: formData.youtube_url,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: 'Sukces!',
        description: 'Twój profil został zaktualizowany.',
      });
      await refreshUser();
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        variant: 'destructive',
        title: 'Błąd',
        description: 'Nie udało się zaktualizować profilu. Spróbuj ponownie.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{siteTitle('O Mnie')}</title>
        <meta name="description" content={`Edytuj swój profil publiczny w ${SITE.fullName}.`} />
      </Helmet>
      <div className="min-h-screen bg-black text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 1, y: 0 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl sm:text-5xl font-bold mb-2">Edytuj <span className="text-amber-500">Profil</span></h1>
            <p className="text-gray-400 text-lg mb-8">
              Zaktualizuj swoje informacje, które będą widoczne dla innych na stronie członków.
            </p>
          </motion.div>

          <motion.form
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            onSubmit={handleSubmit}
            className="space-y-8 bg-gradient-to-br from-amber-900/10 to-black border border-amber-900/20 rounded-xl p-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                    <Label htmlFor="about_me" className="text-lg">Krótki opis</Label>
                    <Textarea
                    id="about_me"
                    name="about_me"
                    value={formData.about_me}
                    onChange={handleChange}
                    placeholder="Opowiedz coś o sobie, swoich streamach lub zainteresowaniach..."
                    className="mt-2 bg-zinc-900 border-amber-900/30 text-white focus:ring-amber-500"
                    maxLength="200"
                    />
                    <p className="text-xs text-gray-400 mt-1">{formData.about_me.length} / 200 znaków</p>
                </div>

                <div>
                    <Label htmlFor="discord_url">Link do Discorda</Label>
                    <Input
                    id="discord_url"
                    name="discord_url"
                    type="url"
                    value={formData.discord_url}
                    onChange={handleChange}
                    placeholder="https://discord.gg/..."
                    className="mt-2 bg-zinc-900 border-amber-900/30 text-white focus:ring-amber-500"
                    />
                </div>
                <div>
                    <Label htmlFor="instagram_url">Link do Instagrama</Label>
                    <Input
                    id="instagram_url"
                    name="instagram_url"
                    type="url"
                    value={formData.instagram_url}
                    onChange={handleChange}
                    placeholder="https://instagram.com/..."
                    className="mt-2 bg-zinc-900 border-amber-900/30 text-white focus:ring-amber-500"
                    />
                </div>
                <div>
                    <Label htmlFor="tiktok_url">Link do TikToka</Label>
                    <Input
                    id="tiktok_url"
                    name="tiktok_url"
                    type="url"
                    value={formData.tiktok_url}
                    onChange={handleChange}
                    placeholder="https://tiktok.com/@..."
                    className="mt-2 bg-zinc-900 border-amber-900/30 text-white focus:ring-amber-500"
                    />
                </div>
                <div>
                    <Label htmlFor="youtube_url">Link do YouTube</Label>
                    <Input
                    id="youtube_url"
                    name="youtube_url"
                    type="url"
                    value={formData.youtube_url}
                    onChange={handleChange}
                    placeholder="https://youtube.com/channel/..."
                    className="mt-2 bg-zinc-900 border-amber-900/30 text-white focus:ring-amber-500"
                    />
                </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={loading} className="bg-amber-600 hover:bg-amber-700 text-white font-bold">
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Zapisz zmiany
              </Button>
            </div>
          </motion.form>
        </div>
      </div>
    </>
  );
};

export default AboutMePage;