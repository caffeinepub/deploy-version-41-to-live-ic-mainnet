import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, GraduationCap, FileText, Upload, Search } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface RoleSelectionPageProps {
  onRoleSelect: (role: 'admin' | 'teacher') => void;
  selectedRole: 'admin' | 'teacher' | null;
}

export default function RoleSelectionPage({ onRoleSelect, selectedRole }: RoleSelectionPageProps) {
  const { login, isLoggingIn } = useInternetIdentity();

  const handleRoleLogin = async (role: 'admin' | 'teacher') => {
    onRoleSelect(role);
    try {
      await login();
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="mb-8 flex justify-center">
          <img 
            src="/assets/LOGO SMK BADIN 2022.jpg" 
            alt="Logo SMK BADIN TUARAN" 
            className="h-32 w-32 object-contain rounded-full shadow-lg"
          />
        </div>
        
        <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
          APLIKASI PENDAFTARAN ONLINE
        </h1>
        <h2 className="text-xl md:text-3xl lg:text-4xl font-semibold text-primary mb-2">
          MERENTAS DESA MSSD TUARAN
        </h2>
        <h3 className="text-lg md:text-2xl lg:text-3xl font-semibold text-primary mb-4">
          (PENDIDIKAN KHAS) KALI KE-5 TAHUN 2026
        </h3>
        <p className="text-base md:text-lg lg:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Sistem pengurusan dokumen pendaftaran dan keputusan perlumbaan untuk acara larian merentas desa pendidikan khas peringkat daerah
        </p>
      </div>

      {/* Role Selection Cards */}
      <div className="max-w-4xl mx-auto mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">Pilih Peranan Anda</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Admin Card */}
          <Card className="border-2 hover:border-primary transition-colors cursor-pointer">
            <CardHeader className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Pentadbir</CardTitle>
              <CardDescription className="text-base">
                Akses penuh untuk mengurus semua sekolah dan dokumen
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Search className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>Cari dan lihat semua sekolah</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>Akses kepada semua dokumen</span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>Pantau status muat naik</span>
                </li>
              </ul>
              <Button 
                className="w-full" 
                size="lg"
                onClick={() => handleRoleLogin('admin')}
                disabled={isLoggingIn}
              >
                {isLoggingIn && selectedRole === 'admin' ? 'Memuatkan...' : 'Log Masuk sebagai Pentadbir'}
              </Button>
            </CardContent>
          </Card>

          {/* Teacher Card */}
          <Card className="border-2 hover:border-primary transition-colors cursor-pointer">
            <CardHeader className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Guru</CardTitle>
              <CardDescription className="text-base">
                Muat naik dan urus dokumen sekolah anda
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Upload className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>Muat naik 6 jenis dokumen</span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>Urus dokumen sekolah anda</span>
                </li>
                <li className="flex items-start gap-2">
                  <GraduationCap className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                  <span>Akses mudah dan selamat</span>
                </li>
              </ul>
              <Button 
                className="w-full" 
                size="lg"
                onClick={() => handleRoleLogin('teacher')}
                disabled={isLoggingIn}
              >
                {isLoggingIn && selectedRole === 'teacher' ? 'Memuatkan...' : 'Log Masuk sebagai Guru'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        <Card>
          <CardHeader>
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Upload className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Muat Naik Mudah</CardTitle>
            <CardDescription>
              Muat naik dokumen dengan mudah dan selamat
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>6 Jenis Dokumen</CardTitle>
            <CardDescription>
              Organisasi dokumen mengikut jenis yang diperlukan
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Selamat & Terjamin</CardTitle>
            <CardDescription>
              Pengesahan Internet Identity untuk keselamatan maksimum
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Search className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Carian Pantas</CardTitle>
            <CardDescription>
              Admin boleh mencari dan mengurus dokumen dengan mudah
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Document Types Section */}
      <div className="bg-card rounded-lg p-8 border border-border">
        <h2 className="text-2xl font-bold text-center mb-8">Jenis Dokumen yang Diperlukan</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {[
            'Borang R01',
            'Borang M01',
            'Salinan Kad Pengenalan',
            'Salinan Kad OKU',
            'Borang Deklarasi Kesihatan',
            'Borang Kebenaran Video'
          ].map((doc, index) => (
            <div 
              key={index}
              className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg"
            >
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">{index + 1}</span>
              </div>
              <span className="font-medium text-foreground">{doc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
