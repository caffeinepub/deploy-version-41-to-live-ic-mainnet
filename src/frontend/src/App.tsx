import { useEffect, useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import Header from './components/Header';
import Footer from './components/Footer';
import RoleSelectionPage from './pages/RoleSelectionPage';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import PublicDashboard from './pages/PublicDashboard';
import ProfileSetupModal from './components/ProfileSetupModal';
import { Loader2 } from 'lucide-react';

function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [selectedRole, setSelectedRole] = useState<'admin' | 'teacher' | null>(null);

  const isAuthenticated = !!identity;

  // Check if this is a public share link
  const isPublicView = window.location.pathname === '/public' || window.location.search.includes('token=');

  // Reset state when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      setSelectedRole(null);
    }
  }, [isAuthenticated]);

  // Show public dashboard if accessing public share link
  if (isPublicView) {
    return <PublicDashboard />;
  }

  // Show loading spinner during initialization
  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // Not authenticated - show role selection page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1">
          <RoleSelectionPage onRoleSelect={setSelectedRole} selectedRole={selectedRole} />
        </main>
        <Footer />
      </div>
    );
  }

  // Authenticated but profile loading - show minimal loading state
  if (profileLoading && !isFetched) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  // Show profile setup modal if no profile exists
  const showProfileSetup = isAuthenticated && isFetched && userProfile === null;

  if (showProfileSetup) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1">
          <ProfileSetupModal selectedRole={selectedRole} />
        </main>
        <Footer />
      </div>
    );
  }

  // Show appropriate dashboard based on user role
  if (userProfile) {
    const isAdmin = userProfile.role.__kind__ === 'admin';

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header isAdmin={isAdmin} />
        <main className="flex-1">
          {isAdmin ? <AdminDashboard /> : <TeacherDashboard />}
        </main>
        <Footer />
      </div>
    );
  }

  // Fallback - should not reach here normally
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}

export default App;
