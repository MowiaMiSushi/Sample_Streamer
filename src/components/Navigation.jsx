import React, { useState } from 'react';
import BrandLogo from '@/components/BrandLogo';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Menu, X, Users, Shield, LogOut, FileText, Lock, UserCircle, Server, LogIn } from 'lucide-react';
import { ASSETS } from '@/lib/assets';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Navigation = () => {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-black/95 backdrop-blur-sm border-b border-amber-900/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="group">
            <BrandLogo size="sm" className="group-hover:scale-105 transition-transform" />
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/') ? 'text-amber-500' : 'text-gray-300 hover:text-white'
              }`}
            >
              Strona Główna
            </Link>
            <Link
              to="/members"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                isActive('/members') ? 'text-amber-500' : 'text-gray-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              Członkowie
            </Link>
             <Link
              to="/servers"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                isActive('/servers') ? 'text-amber-500' : 'text-gray-300 hover:text-white'
              }`}
            >
              <Server className="w-4 h-4" />
              Nasze Serwery
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  isActive('/admin') ? 'text-amber-500' : 'text-gray-300 hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {!user && (
              <Link to="/login">
                <Button
                  size="sm"
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Zaloguj się
                </Button>
              </Link>
            )}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-10 w-10 rounded-full p-0 hover:bg-transparent"
                    title="Menu konta"
                  >
                    <img
                      src={user.twitch_profile_image || ASSETS.defaultAvatar}
                      alt={user.twitch_display_name}
                      className="w-10 h-10 rounded-full border-2 border-amber-600 hover:border-amber-400 transition-colors object-cover cursor-pointer"
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-zinc-900 border-amber-900/30 text-white" align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.twitch_display_name}</p>
                      <p className="text-xs leading-none text-gray-400">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-amber-900/30" />
                  <DropdownMenuItem asChild className="cursor-pointer focus:bg-amber-900/30">
                    <Link to="/o-mnie">
                      <UserCircle className="mr-2 h-4 w-4" />
                      <span>Edytuj profil</span>
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild className="cursor-pointer focus:bg-amber-900/30">
                      <Link to="/admin">
                        <Shield className="mr-2 h-4 w-4" />
                        <span>Panel Admina</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator className="bg-amber-900/30" />
                  <DropdownMenuItem
                    className="cursor-pointer focus:bg-amber-900/30 focus:text-amber-400"
                    onSelect={(e) => {
                      e.preventDefault();
                      logout();
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Wyloguj</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden border-t border-amber-900/30"
        >
          <div className="px-4 py-4 space-y-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive('/') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'
              }`}
            >
              Strona Główna
            </Link>
            <Link
              to="/members"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${
                isActive('/members') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'
              }`}
            >
              <Users className="w-4 h-4" />
              Członkowie
            </Link>
            <Link
              to="/servers"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${
                isActive('/servers') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'
              }`}
            >
              <Server className="w-4 h-4" />
              Nasze Serwery
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${
                  isActive('/admin') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            {!user && (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-white bg-amber-600 hover:bg-amber-700"
              >
                <LogIn className="w-4 h-4" />
                Zaloguj się
              </Link>
            )}
            <div className="pt-3 border-t border-amber-900/30 space-y-3">
              <Link to="/regulamin" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium ${isActive('/regulamin') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'}`}><FileText className="w-4 h-4" />Regulamin</Link>
              <Link to="/polityka-prywatnosci" onClick={() => setMobileMenuOpen(false)} className={`flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium ${isActive('/polityka-prywatnosci') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'}`}><Lock className="w-4 h-4" />Polityka Prywatności</Link>
            </div>
            {user && (
              <div className="pt-3 border-t border-amber-900/30">
                <Link
                  to="/o-mnie"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-amber-900/20 transition-colors"
                >
                  <img
                    src={user.twitch_profile_image || ASSETS.defaultAvatar}
                    alt={user.twitch_display_name}
                    className="w-10 h-10 rounded-full border-2 border-amber-600 object-cover"
                  />
                  <div>
                    <p className="text-base font-medium text-white">{user.twitch_display_name}</p>
                    <p className="text-sm text-amber-500">Edytuj profil →</p>
                  </div>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium mt-2 ${isActive('/admin') ? 'text-amber-500 bg-amber-900/20' : 'text-gray-300'}`}
                  >
                    <Shield className="w-4 h-4" />
                    Panel Admina
                  </Link>
                )}
                <Button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  variant="outline"
                  className="w-full mt-3 border-amber-600 text-amber-500 hover:bg-amber-600 hover:text-white"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Wyloguj
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navigation;