import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useNavigate, Navigate, useSearchParams, Link } from 'react-router-dom';
import { LogIn, Shield, Users, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { SITE, siteTitle, getDemoAccount } from '@/lib/siteConfig';
import { ASSETS } from '@/lib/assets';

const AdminDemoCredentials = () => {
  const account = getDemoAccount('admin');
  return (
    <div className="rounded-lg border border-amber-900/40 bg-amber-950/20 p-4 text-sm space-y-1">
      <p className="font-semibold text-amber-500">{account.label} — dane demo:</p>
      <p className="text-gray-300">
        Email: <span className="text-white font-mono">{account.email}</span>
      </p>
      <p className="text-gray-300">
        Hasło: <span className="text-white font-mono">{account.password}</span>
      </p>
    </div>
  );
};

const JoinPage = () => {
  const { user, loginWithTwitch, loginWithEmail } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'admin' ? 'admin' : 'member';

  const [tab, setTab] = useState(initialTab);
  const adminAccount = getDemoAccount('admin');
  const [email, setEmail] = useState(adminAccount.email);
  const [password, setPassword] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tab !== 'admin') return undefined;

    let cancelled = false;
    const loadMembers = async () => {
      setLoadingMembers(true);
      try {
        const { data, error: fetchError } = await supabase
          .from('users')
          .select('id, twitch_display_name, twitch_username, status, role, is_admin')
          .eq('status', 'approved')
          .order('display_order', { ascending: true });

        if (fetchError) throw fetchError;

        const memberList = (data || []).filter(
          (m) => m.role !== 'admin' && !m.is_admin
        );

        if (!cancelled) {
          setMembers(memberList);
        }
      } catch (err) {
        console.error('Nie udało się pobrać członków:', err);
        if (!cancelled) setMembers([]);
      } finally {
        if (!cancelled) setLoadingMembers(false);
      }
    };

    loadMembers();
    return () => {
      cancelled = true;
    };
  }, [tab]);

  if (user) {
    return <Navigate to={user.role === 'admin' || user.is_admin ? '/admin' : '/'} replace />;
  }

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setError('');
    if (nextTab === 'admin') {
      setEmail(adminAccount.email);
      setPassword('');
      setSelectedMemberId('');
    }
  };

  const fillDemoAdmin = () => {
    setEmail(adminAccount.email);
    setPassword(adminAccount.password);
    setError('');
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginWithEmail(email, password, {
        impersonateMemberId: selectedMemberId || undefined,
      });
      navigate(selectedMemberId ? '/o-mnie' : '/admin');
    } catch (err) {
      setError(err.message || 'Logowanie nie powiodło się.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{siteTitle(tab === 'admin' ? 'Logowanie Admin' : 'Zaloguj się')}</title>
        <meta name="description" content={`Logowanie — ${SITE.fullName}`} />
      </Helmet>

      <div className="min-h-[calc(100vh-4rem)] bg-black text-white flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-900/20 rounded-full blur-3xl opacity-50" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 max-w-md w-full bg-zinc-900/80 backdrop-blur-xl border border-amber-900/30 p-8 rounded-2xl shadow-2xl"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <div className="p-4 bg-amber-600/10 rounded-full mb-4 border border-amber-600/20">
              {tab === 'admin' ? (
                <Shield className="w-12 h-12 text-amber-500" />
              ) : (
                <Users className="w-12 h-12 text-amber-500" />
              )}
            </div>

            <h1 className="text-3xl font-bold mb-2">
              {tab === 'admin' ? (
                <>
                  Panel <span className="text-amber-500">Admin</span>
                </>
              ) : (
                <>
                  Strefa <span className="text-amber-500">Członkowska</span>
                </>
              )}
            </h1>
            <p className="text-gray-400 text-sm">
              {tab === 'admin'
                ? 'Logowanie administratora. Możesz też wejść na konto wybranego członka.'
                : 'Zaloguj się kontem Twitch, aby dołączyć do społeczności.'}
            </p>
          </div>

          <div className="flex gap-2 mb-6 p-1 bg-zinc-800/80 rounded-lg">
            <button
              type="button"
              onClick={() => switchTab('member')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                tab === 'member' ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              Członek
            </button>
            <button
              type="button"
              onClick={() => switchTab('admin')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${
                tab === 'admin' ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin
            </button>
          </div>

          {tab === 'member' ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-400 text-center">
                To jest panel logowania dla członków {SITE.fullName}. Po autoryzacji Twitch
                Twój profil pojawi się na liście członków (po zatwierdzeniu przez admina).
              </p>

              <Button
                type="button"
                onClick={loginWithTwitch}
                size="lg"
                className="w-full bg-[#9146FF] hover:bg-[#772ce8] text-white font-bold py-6"
              >
                <img src={ASSETS.twitchIcon} alt="" className="w-6 h-6 mr-3" aria-hidden="true" />
                Zaloguj przez Twitch
              </Button>
            </div>
          ) : (
            <>
              <AdminDemoCredentials />

              <form onSubmit={handleAdminLogin} className="space-y-4 mt-6">
                <div>
                  <Label htmlFor="email" className="text-gray-300">Email admina</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="mt-1 bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="password" className="text-gray-300">Hasło</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="mt-1 bg-zinc-800 border-zinc-700 text-white"
                  />
                </div>

                <div>
                  <Label className="text-gray-300">
                    Zaloguj jako członek <span className="text-gray-500">(opcjonalnie)</span>
                  </Label>
                  <Select
                    value={selectedMemberId || '__admin__'}
                    onValueChange={(value) =>
                      setSelectedMemberId(value === '__admin__' ? '' : value)
                    }
                    disabled={loadingMembers}
                  >
                    <SelectTrigger className="mt-1 bg-zinc-800 border-zinc-700 text-white">
                      <SelectValue placeholder={loadingMembers ? 'Ładowanie…' : 'Panel admina (bez podszywania)'} />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-700 text-white">
                      <SelectItem value="__admin__">Panel admina (bez podszywania)</SelectItem>
                      {members.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.twitch_display_name} (@{member.twitch_username})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500 mt-1.5">
                    Impersonacja członka — tylko dev/demo.
                  </p>
                </div>

                {error && (
                  <p className="text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <Button
                  type="button"
                  variant="outline"
                  onClick={fillDemoAdmin}
                  className="w-full border-amber-900/50 text-amber-500 hover:bg-amber-900/20"
                >
                  Wypełnij dane demo admina
                </Button>

                <Button
                  type="submit"
                  disabled={loading}
                  size="lg"
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-6"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <LogIn className="w-5 h-5 mr-2" />
                      {selectedMemberId ? 'Zaloguj jako członek' : 'Zaloguj do panelu admina'}
                    </>
                  )}
                </Button>
              </form>
            </>
          )}

          <div className="mt-6 text-center">
            <Link to="/" className="text-sm text-gray-500 hover:text-amber-500 transition-colors">
              ← Wróć na stronę główną
            </Link>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default JoinPage;
