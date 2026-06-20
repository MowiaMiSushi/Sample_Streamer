import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Check, X, Shield, Clock } from 'lucide-react';
import { siteTitle } from '@/lib/siteConfig';
import { withRetry } from '@/lib/supabaseRetry';

const AdminPanel = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [loadingStats, setLoadingStats] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await withRetry(() =>
        supabase
          .from('users')
          .select('*')
          .order('created_at', { ascending: false })
      );

      if (error) throw error;
      setUsers(data || []);

      const approvedIds = data.filter((u) => u.status === 'approved').map((u) => u.id);
      if (approvedIds.length > 0) {
        fetchStats(approvedIds);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        variant: 'destructive',
        title: 'Błąd',
        description: 'Nie udało się pobrać listy użytkowników.',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async (userIds) => {
    setLoadingStats(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-stream-stats', {
        body: { userIds },
      });

      if (error) throw error;
      setStats(data.stats || {});
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (userId, newStatus) => {
    try {
      let newDisplayOrder = null;
      if (newStatus === 'approved') {
        const { data: maxOrderData, error: maxOrderError } = await supabase
          .from('users')
          .select('display_order')
          .not('display_order', 'is', null)
          .order('display_order', { ascending: false })
          .limit(1)
          .single();

        if (maxOrderError && maxOrderError.code !== 'PGRST116') throw maxOrderError;
        
        newDisplayOrder = (maxOrderData?.display_order || 0) + 1;
      }
      
      const updatePayload = { 
        status: newStatus,
        ...(newDisplayOrder !== null && { display_order: newDisplayOrder })
      };
      
      const { data, error } = await supabase
        .from('users')
        .update(updatePayload)
        .eq('id', userId)
        .select();

      if (error) throw error;

      if (data) {
        toast({
          title: 'Sukces',
          description: `Status użytkownika został zaktualizowany na "${newStatus}".`,
        });
        fetchUsers();
      }
    } catch (error) {
      console.error('Error updating user status:', error);
      toast({
        variant: 'destructive',
        title: 'Błąd',
        description: 'Nie udało się zaktualizować statusu użytkownika.',
      });
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({ role: newRole })
        .eq('id', userId)
        .select();

      if (error) throw error;

      if (data) {
        toast({
          title: 'Sukces',
          description: 'Zmieniono rolę użytkownika.',
        });
        fetchUsers();
      }
    } catch (error) {
      console.error('Error changing user role:', error);
      toast({
        variant: 'destructive',
        title: 'Błąd',
        description: 'Nie udało się zmienić roli użytkownika.',
      });
    }
  };

  const pendingUsers = users.filter((user) => user.status === 'pending' || user.status === null);
  const approvedUsers = users.filter((user) => user.status === 'approved');
  const rejectedUsers = users.filter((user) => user.status === 'rejected');

  const UserRow = ({ user }) => (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700/50 mb-3"
    >
      <div className="flex items-center gap-4">
        <img src={user.twitch_profile_image} alt={user.twitch_display_name} className="w-12 h-12 rounded-full" />
        <div>
          <p className="font-bold text-white flex items-center gap-2">
            {user.twitch_display_name}
            {user.role === 'admin' && <Shield className="w-4 h-4 text-amber-500" title="Administrator" />}
          </p>
          <p className="text-sm text-gray-400">@{user.twitch_username}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        {user.status === 'approved' && (
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-800 rounded border border-gray-700" title="Godziny streamowane w ostatnich 30 dniach (na podstawie VOD)">
                <Clock className="w-4 h-4 text-amber-500" />
                {loadingStats ? (
                    <Loader2 className="w-3 h-3 animate-spin text-gray-500" />
                ) : (
                    <span className="text-sm font-mono text-gray-200">
                        {stats[user.id] !== undefined ? `${stats[user.id]}h` : '0h'}
                    </span>
                )}
            </div>
        )}

        <div className="flex items-center gap-2">
            {user.status !== 'approved' && (
            <Button
                size="sm"
                variant="ghost"
                className="text-green-400 hover:bg-green-900/50 hover:text-green-300"
                onClick={() => handleStatusChange(user.id, 'approved')}
            >
                <Check className="w-5 h-5" />
            </Button>
            )}
            {user.status !== 'rejected' && (
            <Button
                size="sm"
                variant="ghost"
                className="text-red-400 hover:bg-amber-900/50 hover:text-red-300"
                onClick={() => handleStatusChange(user.id, 'rejected')}
            >
                <X className="w-5 h-5" />
            </Button>
            )}
            <Button
                size="sm"
                variant="ghost"
                className={`${user.role === 'admin' ? 'text-amber-500' : 'text-gray-400'} hover:bg-gray-700`}
                onClick={() => handleRoleChange(user.id, user.role === 'admin' ? 'user' : 'admin')}
                title={user.role === 'admin' ? "Odbierz admina" : "Nadaj admina"}
            >
                <Shield className="w-5 h-5" />
            </Button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <>
      <Helmet>
        <title>{siteTitle('Panel Admina')}</title>
      </Helmet>
      <div className="min-h-screen bg-black text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-center mb-10 text-amber-500">Panel Administratora</h1>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-12 h-12 text-amber-500 animate-spin" />
            </div>
          ) : (
            <>
              <UserSection title="Oczekujący na zatwierdzenie" users={pendingUsers} UserRowComponent={UserRow} />
              <UserSection title="Zatwierdzeni członkowie" users={approvedUsers} UserRowComponent={UserRow} />
              <UserSection title="Odrzuceni" users={rejectedUsers} UserRowComponent={UserRow} />
            </>
          )}
        </div>
      </div>
    </>
  );
};

const UserSection = ({ title, users, UserRowComponent }) => (
    <div className="mb-12">
      <h2 className="text-2xl font-semibold text-gray-300 border-b-2 border-red-800/50 pb-2 mb-6">{title} ({users.length})</h2>
      {users.length > 0 ? (
        <AnimatePresence>
          {users.map((user) => (
            <UserRowComponent key={user.id} user={user} />
          ))}
        </AnimatePresence>
      ) : (
        <p className="text-gray-500 italic">Brak użytkowników w tej sekcji.</p>
      )}
    </div>
  );

export default AdminPanel;