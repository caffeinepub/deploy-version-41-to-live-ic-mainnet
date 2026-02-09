import { useEffect, useState } from 'react';
import { useGetPublicDashboardData } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, School, TrendingUp, Eye } from 'lucide-react';
import { AthleteCategory } from '../backend';

const CATEGORY_LABELS: Record<AthleteCategory, string> = {
  [AthleteCategory.bpJuniorLelaki]: 'BP Junior Lelaki',
  [AthleteCategory.bpJuniorPerempuan]: 'BP Junior Perempuan',
  [AthleteCategory.bpSeniorLelaki]: 'BP Senior Lelaki',
  [AthleteCategory.bpSeniorPerempuan]: 'BP Senior Perempuan',
  [AthleteCategory.blJuniorLelaki]: 'BL Junior Lelaki',
  [AthleteCategory.blJuniorPerempuan]: 'BL Junior Perempuan',
  [AthleteCategory.blSeniorLelaki]: 'BL Senior Lelaki',
  [AthleteCategory.blSeniorPerempuan]: 'BL Senior Perempuan',
  [AthleteCategory.bdJuniorLelaki]: 'BD Junior Lelaki',
  [AthleteCategory.bdJuniorPerempuan]: 'BD Junior Perempuan',
  [AthleteCategory.bdSeniorLelaki]: 'BD Senior Lelaki',
  [AthleteCategory.bdSeniorPerempuan]: 'BD Senior Perempuan',
};

export default function PublicDashboard() {
  const [shareToken, setShareToken] = useState<string | null>(null);

  useEffect(() => {
    // Extract share token from URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    setShareToken(token);
  }, []);

  const { data, isLoading, error } = useGetPublicDashboardData(shareToken);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4 py-4">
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
                <p className="text-xs md:text-sm text-muted-foreground flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Papan Pemuka Awam - Hanya Lihat
                </p>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-border">
          <div className="container mx-auto px-4 py-4">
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
                  Papan Pemuka Awam - Hanya Lihat
                </p>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle className="text-destructive">Ralat Akses</CardTitle>
              <CardDescription>
                Pautan kongsian tidak sah atau telah tamat tempoh. Sila hubungi pentadbir untuk mendapatkan pautan yang sah.
              </CardDescription>
            </CardHeader>
          </Card>
        </main>
      </div>
    );
  }

  const totalParticipants = data.registrations.length;
  const totalSchools = data.schoolSummaries.length;

  // Calculate category distribution
  const categoryDistribution = new Map<AthleteCategory, number>();
  data.registrations.forEach(reg => {
    const count = categoryDistribution.get(reg.category) || 0;
    categoryDistribution.set(reg.category, count + 1);
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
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
              <p className="text-xs md:text-sm text-muted-foreground flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Papan Pemuka Awam - Hanya Lihat
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Ringkasan Pendaftaran Peserta</h2>
          <p className="text-muted-foreground">
            Data pendaftaran dikemas kini secara langsung
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jumlah Peserta</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalParticipants}</div>
              <p className="text-xs text-muted-foreground">
                Peserta berdaftar
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jumlah Sekolah</CardTitle>
              <School className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSchools}</div>
              <p className="text-xs text-muted-foreground">
                Sekolah menyertai
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Kategori Aktif</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{categoryDistribution.size}</div>
              <p className="text-xs text-muted-foreground">
                Daripada 12 kategori
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Category Distribution */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Taburan Kategori</CardTitle>
            <CardDescription>
              Bilangan peserta mengikut kategori
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from(categoryDistribution.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between p-4 border rounded-lg">
                    <span className="font-medium">{CATEGORY_LABELS[category]}</span>
                    <Badge variant="default">{count} peserta</Badge>
                  </div>
                ))}
            </div>
            {categoryDistribution.size === 0 && (
              <p className="text-center text-muted-foreground py-8">
                Tiada pendaftaran lagi
              </p>
            )}
          </CardContent>
        </Card>

        {/* School Summaries */}
        <Card>
          <CardHeader>
            <CardTitle>Ringkasan Sekolah</CardTitle>
            <CardDescription>
              Bilangan peserta mengikut sekolah dan kategori
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {data.schoolSummaries
                .sort((a, b) => Number(b.totalParticipants) - Number(a.totalParticipants))
                .map((school) => (
                  <div key={school.school} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-lg">{school.school}</h3>
                      <Badge variant="outline" className="text-base">
                        {Number(school.totalParticipants)} peserta
                      </Badge>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {school.categories.map((cat) => (
                        <div key={cat.category} className="flex items-center justify-between text-sm p-2 bg-muted rounded">
                          <span className="text-muted-foreground">{CATEGORY_LABELS[cat.category]}</span>
                          <span className="font-medium">{Number(cat.count)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              {data.schoolSummaries.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  Tiada sekolah berdaftar lagi
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      <footer className="bg-muted/50 border-t border-border py-6 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025. Dibina dengan ❤️ menggunakan <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">caffeine.ai</a></p>
        </div>
      </footer>
    </div>
  );
}
