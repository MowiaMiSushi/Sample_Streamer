import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Loader2, PlusCircle, Edit, Trash2, Copy, Server } from 'lucide-react';
import { SITE, siteTitle } from '@/lib/siteConfig';
import { withRetry } from '@/lib/supabaseRetry';

const ServerCard = ({ server, isAdmin, onEdit, onDelete }) => {
    const { toast } = useToast();

    const handleCopy = () => {
        navigator.clipboard.writeText(server.server_ip);
        toast({
            title: "Skopiowano!",
            description: "Adres IP serwera został skopiowany do schowka.",
        });
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="bg-zinc-900/50 border border-amber-900/30 rounded-lg overflow-hidden relative group"
        >
            <div className="p-5">
                <div className="flex items-center gap-4 mb-4">
                    <img src={server.game_logo_url || "https://images.unsplash.com/photo-1614680376739-414d95ff43df"} alt={server.game_name} className="w-16 h-16 rounded-md object-cover bg-zinc-800" />
                    <div>
                        <h3 className="text-xl font-bold text-white">{server.game_name}</h3>
                        <p className="text-sm text-gray-400">Serwer Społeczności</p>
                    </div>
                </div>
                <div className="bg-black/50 p-3 rounded-md flex items-center justify-between">
                    <code className="text-red-400 font-mono text-sm">{server.server_ip}</code>
                    <Button variant="ghost" size="icon" onClick={handleCopy} className="text-gray-400 hover:text-white">
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            {isAdmin && (
                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-blue-400 hover:bg-blue-900/50" onClick={() => onEdit(server)}>
                        <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialogTrigger asChild>
                         <Button size="icon" variant="ghost" className="h-8 w-8 text-amber-500 hover:bg-amber-900/50" onClick={() => onDelete(server.id)}>
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                </div>
            )}
        </motion.div>
    );
};

const ServerForm = ({ server, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        game_name: server?.game_name || '',
        server_ip: server?.server_ip || '',
        game_logo_url: server?.game_logo_url || '',
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        await onSave(formData);
        setIsSaving(false);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label htmlFor="game_name" className="text-gray-300">Nazwa Gry</Label>
                <Input id="game_name" value={formData.game_name} onChange={handleChange} required className="bg-zinc-800 border-zinc-700 text-white" />
            </div>
            <div>
                <Label htmlFor="server_ip" className="text-gray-300">Adres IP Serwera</Label>
                <Input id="server_ip" value={formData.server_ip} onChange={handleChange} required className="bg-zinc-800 border-zinc-700 text-white" />
            </div>
            <div>
                <Label htmlFor="game_logo_url" className="text-gray-300">URL do logo gry (opcjonalnie)</Label>
                <Input id="game_logo_url" value={formData.game_logo_url} onChange={handleChange} className="bg-zinc-800 border-zinc-700 text-white" />
            </div>
            <DialogFooter>
                 <Button type="button" variant="outline" onClick={onCancel} className="border-gray-600 text-gray-300 hover:bg-gray-800">Anuluj</Button>
                <Button type="submit" disabled={isSaving} className="bg-amber-600 hover:bg-amber-700 text-white">
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Zapisz
                </Button>
            </DialogFooter>
        </form>
    );
};

const ServersPage = () => {
    const { isAdmin } = useAuth();
    const supabase = useSupabase();
    const { toast } = useToast();
    const [servers, setServers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isAlertOpen, setIsAlertOpen] = useState(false);
    const [editingServer, setEditingServer] = useState(null);
    const [deletingServerId, setDeletingServerId] = useState(null);

    const fetchServers = useCallback(async () => {
        try {
            const { data, error } = await withRetry(() =>
                supabase.from('game_servers').select('*').order('created_at', { ascending: false })
            );
            if (error) throw error;
            setServers(data || []);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Błąd', description: 'Nie udało się pobrać listy serwerów.' });
        } finally {
            setLoading(false);
        }
    }, [supabase, toast]);

    useEffect(() => {
        fetchServers();
    }, [fetchServers]);

    const handleSaveServer = async (serverData) => {
        try {
            const { error: sessionError } = await supabase.auth.getSession();
            if (sessionError) throw sessionError;

            let error;
            if (editingServer) {
                ({ error } = await supabase.from('game_servers').update(serverData).eq('id', editingServer.id));
            } else {
                ({ error } = await supabase.from('game_servers').insert([serverData]));
            }
            if (error) throw error;
            toast({ title: 'Sukces!', description: `Serwer został ${editingServer ? 'zaktualizowany' : 'dodany'}.` });
            await fetchServers();
            setIsFormOpen(false);
            setEditingServer(null);
        } catch (error) {
            console.error("Save Server Error:", error);
            toast({ variant: 'destructive', title: 'Błąd', description: `Nie udało się zapisać serwera. ${error.message}` });
        }
    };
    
    const handleDeleteConfirm = async () => {
        if (!deletingServerId) return;
        try {
            const { error: sessionError } = await supabase.auth.getSession();
            if (sessionError) throw sessionError;
            
            const { error } = await supabase.from('game_servers').delete().eq('id', deletingServerId);
            if (error) throw error;
            toast({ title: 'Usunięto!', description: 'Serwer został pomyślnie usunięty.' });
            await fetchServers();
        } catch (error) {
            console.error("Delete Server Error:", error);
            toast({ variant: 'destructive', title: 'Błąd', description: `Nie udało się usunąć serwera. ${error.message}` });
        } finally {
            setIsAlertOpen(false);
            setDeletingServerId(null);
        }
    };
    
    const handleEdit = (server) => {
        setEditingServer(server);
        setIsFormOpen(true);
    };

    const handleAddNew = () => {
        setEditingServer(null);
        setIsFormOpen(true);
    };
    
    const handleDelete = (id) => {
        setDeletingServerId(id);
        setIsAlertOpen(true);
    };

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
                <title>{siteTitle('Nasze Serwery')}</title>
                <meta name="description" content={`Sprawdź listę serwerów gier dostępnych dla społeczności ${SITE.fullName}.`} />
            </Helmet>

            <div className="min-h-screen bg-black text-white py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center mb-12">
                        <div className="text-center sm:text-left">
                            <h1 className="text-4xl sm:text-5xl font-bold mb-2">Nasze <span className="text-amber-500">Serwery</span></h1>
                            <p className="text-gray-400 text-lg">Serwery gier naszej społeczności.</p>
                        </div>
                         {isAdmin && (
                            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                                <DialogTrigger asChild>
                                    <Button onClick={handleAddNew} className="bg-amber-600 hover:bg-amber-700 text-white hidden sm:flex">
                                        <PlusCircle className="mr-2 h-4 w-4" /> Dodaj Serwer
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{editingServer ? 'Edytuj Serwer' : 'Dodaj Nowy Serwer'}</DialogTitle>
                                        <DialogDescription>Wypełnij poniższe pola, aby dodać lub zaktualizować serwer.</DialogDescription>
                                    </DialogHeader>
                                    <ServerForm server={editingServer} onSave={handleSaveServer} onCancel={() => setIsFormOpen(false)} />
                                </DialogContent>
                            </Dialog>
                        )}
                    </motion.div>
                    
                    {isAdmin && (
                         <div className="sm:hidden mb-8">
                            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                                <DialogTrigger asChild>
                                    <Button onClick={handleAddNew} className="bg-amber-600 hover:bg-amber-700 text-white w-full">
                                        <PlusCircle className="mr-2 h-4 w-4" /> Dodaj Serwer
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>{editingServer ? 'Edytuj Serwer' : 'Dodaj Nowy Serwer'}</DialogTitle>
                                    </DialogHeader>
                                    <ServerForm server={editingServer} onSave={handleSaveServer} onCancel={() => setIsFormOpen(false)} />
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}

                    <AnimatePresence>
                    {servers.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
                            {servers.map(server => (
                                <ServerCard key={server.id} server={server} isAdmin={isAdmin} onEdit={handleEdit} onDelete={handleDelete} />
                            ))}
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Czy na pewno chcesz usunąć ten serwer?</AlertDialogTitle>
                                    <AlertDialogDescription>Tej operacji nie można cofnąć. Serwer zostanie trwale usunięty z bazy danych.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Anuluj</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Usuń</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    ) : (
                        <div className="text-center py-16 col-span-full">
                            <Server className="mx-auto h-16 w-16 text-gray-600 mb-4" />
                            <p className="text-gray-400 text-lg">Brak dostępnych serwerów.</p>
                            <p className="text-gray-500">Administrator nie dodał jeszcze żadnych serwerów gier.</p>
                        </div>
                    )}
                    </AnimatePresence>
                </div>
            </div>
        </>
    );
};

export default ServersPage;