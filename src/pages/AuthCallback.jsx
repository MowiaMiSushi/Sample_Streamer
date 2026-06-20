import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { SITE } from '@/lib/siteConfig';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';

const AuthCallback = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const error = urlParams.get('error');
      const errorDescription = urlParams.get('error_description');

      if (error) {
        throw new Error(errorDescription || 'Autoryzacja anulowana lub wystąpił błąd Twitch.');
      }

      if (!code) {
        throw new Error('Brak kodu autoryzacji w adresie URL.');
      }

      // redirect_uri musi być identyczny jak w loginWithTwitch
      const redirectUri = `${window.location.origin}/auth/callback`;

      const { data, error: funcError } = await supabase.functions.invoke('twitch-oauth', {
        body: JSON.stringify({
          code,
          redirect_uri: redirectUri,
        }),
      });

      if (funcError) throw funcError;

      if (!data.success) {
        throw new Error(data.error || 'Błąd weryfikacji tokenu Twitch.');
      }

      const { user: twitchUser } = data;

      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('twitch_id', twitchUser.twitch_id)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      let finalUser;

      if (existingUser) {
        const { data: updatedUser, error: updateError } = await supabase
          .from('users')
          .update({
            twitch_username: twitchUser.twitch_username,
            twitch_display_name: twitchUser.twitch_display_name,
            twitch_profile_image: twitchUser.twitch_profile_image,
            email: twitchUser.email,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingUser.id)
          .select()
          .single();

        finalUser = updateError ? existingUser : updatedUser;
      } else {
        const { data: newUser, error: insertError } = await supabase
          .from('users')
          .insert([
            {
              twitch_id: twitchUser.twitch_id,
              twitch_username: twitchUser.twitch_username,
              twitch_display_name: twitchUser.twitch_display_name,
              twitch_profile_image: twitchUser.twitch_profile_image,
              email: twitchUser.email,
              status: 'pending',
            },
          ])
          .select()
          .single();

        if (insertError) throw insertError;
        finalUser = newUser;
      }

      localStorage.setItem(SITE.storageKey, JSON.stringify(finalUser));

      toast({
        title: 'Zalogowano pomyślnie',
        description: finalUser.status === 'pending'
          ? 'Twoja prośba oczekuje na zatwierdzenie przez administratora.'
          : `Witaj, ${finalUser.twitch_display_name}!`,
      });

      navigate('/');
    } catch (error) {
      console.error('Auth callback error:', error);
      toast({
        variant: 'destructive',
        title: 'Błąd logowania',
        description: error.message || 'Nie udało się zalogować przez Twitch.',
      });
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center flex-col gap-4">
      <Loader2 className="w-16 h-16 text-amber-500 animate-spin" />
      <p className="text-white text-xl font-medium">Weryfikacja z Twitch...</p>
      <p className="text-gray-500 text-sm">Proszę czekać, to może potrwać chwilę.</p>
    </div>
  );
};

export default AuthCallback;
