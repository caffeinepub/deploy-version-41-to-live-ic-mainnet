import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { LogOut, LogIn, Loader2, Shield, GraduationCap } from 'lucide-react';
import { useGetCallerUserProfile } from '../hooks/useQueries';

interface HeaderProps {
  isAdmin?: boolean;
}

export default function Header({ isAdmin = false }: HeaderProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="/assets/LOGO SMK BADIN 2022.jpg" 
              alt="Logo SMK BADIN TUARAN" 
              className="h-12 w-12 object-contain rounded-full"
            />
            <div>
              <h1 className="text-base md:text-lg lg:text-xl font-bold text-foreground">
                APLIKASI PENDAFTARAN ONLINE MERENTAS DESA MSSD TUARAN (PENDIDIKAN KHAS) KALI KE-5 TAHUN 2026
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                {isAuthenticated && isAdmin ? 'Panel Pentadbir' : isAuthenticated ? 'Panel Guru' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated && userProfile && (
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-foreground flex items-center gap-2 justify-end">
                  {isAdmin ? (
                    <Shield className="h-4 w-4 text-primary" />
                  ) : (
                    <GraduationCap className="h-4 w-4 text-primary" />
                  )}
                  {userProfile.schoolName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isAdmin ? 'Pentadbir' : 'Guru'}
                </p>
              </div>
            )}
            
            <Button
              onClick={handleAuth}
              disabled={isLoggingIn}
              variant={isAuthenticated ? 'outline' : 'default'}
              className="gap-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memuatkan...
                </>
              ) : isAuthenticated ? (
                <>
                  <LogOut className="h-4 w-4" />
                  Log Keluar
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Log Masuk
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
