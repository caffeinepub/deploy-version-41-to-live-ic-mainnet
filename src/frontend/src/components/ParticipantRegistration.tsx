import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, UserPlus, AlertCircle, CheckCircle2, Printer, RefreshCw, UserX } from 'lucide-react';
import { useRegisterParticipant, useGetAllRegistrations, useGetRegistrationsBySchool, useGetCallerUserProfile } from '../hooks/useQueries';
import { AthleteCategory } from '../backend';
import { toast } from 'sonner';
import PrintableAthleteList from './PrintableAthleteList';

interface ParticipantRegistrationProps {
  isAdmin: boolean;
}

const ATHLETE_CATEGORIES = [
  { value: AthleteCategory.bpJuniorLelaki, label: 'BP Junior Lelaki' },
  { value: AthleteCategory.bpJuniorPerempuan, label: 'BP Junior Perempuan' },
  { value: AthleteCategory.bpSeniorLelaki, label: 'BP Senior Lelaki' },
  { value: AthleteCategory.bpSeniorPerempuan, label: 'BP Senior Perempuan' },
  { value: AthleteCategory.blJuniorLelaki, label: 'BL Junior Lelaki' },
  { value: AthleteCategory.blJuniorPerempuan, label: 'BL Junior Perempuan' },
  { value: AthleteCategory.blSeniorLelaki, label: 'BL Senior Lelaki' },
  { value: AthleteCategory.blSeniorPerempuan, label: 'BL Senior Perempuan' },
  { value: AthleteCategory.bdJuniorLelaki, label: 'BD Junior Lelaki' },
  { value: AthleteCategory.bdJuniorPerempuan, label: 'BD Junior Perempuan' },
  { value: AthleteCategory.bdSeniorLelaki, label: 'BD Senior Lelaki' },
  { value: AthleteCategory.bdSeniorPerempuan, label: 'BD Senior Perempuan' },
];

// Helper to convert string back to AthleteCategory enum
function stringToAthleteCategory(value: string): AthleteCategory | null {
  const category = ATHLETE_CATEGORIES.find(cat => cat.value === value);
  return category ? category.value : null;
}

export default function ParticipantRegistration({ isAdmin }: ParticipantRegistrationProps) {
  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();
  const [formData, setFormData] = useState({
    idNumber: '',
    bibNumber: '',
    name: '',
    school: '',
    category: '', // Store as string for Select component
  });

  const [printView, setPrintView] = useState<{
    category: AthleteCategory;
    categoryLabel: string;
  } | null>(null);

  const registerParticipant = useRegisterParticipant();
  
  // Get registrations based on role - using proper query hooks for automatic synchronization
  const { 
    data: allRegistrations = [], 
    isLoading: loadingAll, 
    isError: errorAll,
    error: errorAllDetails,
    refetch: refetchAll 
  } = useGetAllRegistrations();
  
  const { 
    data: schoolRegistrations = [], 
    isLoading: loadingSchool, 
    isError: errorSchool,
    error: errorSchoolDetails,
    refetch: refetchSchool 
  } = useGetRegistrationsBySchool(
    !isAdmin && userProfile?.schoolName ? userProfile.schoolName : undefined
  );

  // Use appropriate data source based on role
  const registrations = isAdmin ? allRegistrations : schoolRegistrations;
  const isLoadingRegistrations = isAdmin ? loadingAll : loadingSchool;
  const isErrorRegistrations = isAdmin ? errorAll : errorSchool;
  const errorDetails = isAdmin ? errorAllDetails : errorSchoolDetails;
  const refetchRegistrations = isAdmin ? refetchAll : refetchSchool;

  // Calculate category counts for the current school with memoization
  const getCategoryCount = useMemo(() => {
    return (categoryValue: string) => {
      const category = stringToAthleteCategory(categoryValue);
      if (!category) return 0;
      
      const schoolName = isAdmin ? formData.school : userProfile?.schoolName || '';
      if (!schoolName) return 0;
      
      return registrations.filter(
        (r) => r.school === schoolName && r.category === category
      ).length;
    };
  }, [registrations, isAdmin, formData.school, userProfile?.schoolName]);

  // Get athletes by category for printing
  const getAthletesByCategory = (category: AthleteCategory) => {
    if (isAdmin) {
      return registrations.filter((r) => r.category === category);
    } else {
      return registrations.filter(
        (r) => r.category === category && r.school === userProfile?.schoolName
      );
    }
  };

  const handlePrintCategory = (category: AthleteCategory, categoryLabel: string) => {
    setPrintView({ category, categoryLabel });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.category) {
      toast.error('Sila pilih kategori');
      return;
    }

    // Convert string category back to enum
    const categoryEnum = stringToAthleteCategory(formData.category);
    if (!categoryEnum) {
      toast.error('Kategori tidak sah');
      return;
    }

    // For teachers, use their school name
    const schoolName = isAdmin ? formData.school : userProfile?.schoolName || '';
    
    if (!schoolName) {
      toast.error('Nama sekolah tidak dijumpai');
      return;
    }

    // Client-side validation for registration limit
    const currentCount = getCategoryCount(formData.category);
    if (currentCount >= 5) {
      toast.error('Had pendaftaran dicapai', {
        description: 'Pendaftaran dibatalkan: Setiap kategori dihadkan kepada maksima 5 peserta sahaja. Sila semak kategori dan mencuba lagi.',
      });
      return;
    }

    try {
      // Call backend registerParticipant function
      await registerParticipant.mutateAsync({
        idNumber: formData.idNumber,
        bibNumber: formData.bibNumber,
        name: formData.name,
        school: schoolName,
        category: categoryEnum,
      });

      // Show prominent success message
      toast.success('Pendaftaran berjaya!', {
        description: `${formData.name} telah didaftarkan untuk kategori ${ATHLETE_CATEGORIES.find(c => c.value === categoryEnum)?.label}. Senarai peserta dikemas kini secara automatik.`,
        duration: 5000,
      });

      // Reset form
      setFormData({
        idNumber: '',
        bibNumber: '',
        name: '',
        school: isAdmin ? '' : schoolName,
        category: '',
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      
      // Extract error message from backend
      let errorMessage = 'Sila cuba lagi';
      if (error.message) {
        if (error.message.includes('Pendaftaran dibatalkan')) {
          errorMessage = error.message;
        } else if (error.message.includes('BIB Number')) {
          errorMessage = error.message;
        } else if (error.message.includes('Nombor Kad Pengenalan')) {
          errorMessage = error.message;
        } else if (error.message.includes('Unauthorized')) {
          errorMessage = 'Anda tidak mempunyai kebenaran untuk mendaftar peserta untuk sekolah ini';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast.error('Gagal mendaftar peserta', {
        description: errorMessage,
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRetry = () => {
    refetchRegistrations();
  };

  // Show loading only while profile is being fetched
  if (profileLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // BLOCKING STATE: Teacher without profile or school name
  if (!isAdmin && profileFetched && (!userProfile || !userProfile.schoolName)) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <UserX className="h-5 w-5" />
          <AlertTitle>Profil Tidak Lengkap</AlertTitle>
          <AlertDescription className="space-y-2">
            <p>
              Anda perlu melengkapkan profil anda dengan nama sekolah yang betul sebelum boleh mendaftar peserta.
            </p>
            <p className="text-sm">
              Sila log keluar dan log masuk semula untuk menyediakan profil anda dengan betul.
            </p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Show print view if active
  if (printView) {
    const athletes = getAthletesByCategory(printView.category);
    return (
      <PrintableAthleteList
        category={printView.category}
        categoryLabel={printView.categoryLabel}
        athletes={athletes}
        schoolName={!isAdmin ? userProfile?.schoolName : undefined}
        onClose={() => setPrintView(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Pendaftaran Peserta Online</h2>
        <p className="text-muted-foreground">
          Sistem pendaftaran peserta untuk Kejohanan Merentas Desa Pendidikan Khas
        </p>
      </div>

      <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950/20">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-900 dark:text-blue-100">
          <strong>Had Pendaftaran:</strong> Setiap kategori dihadkan kepada maksimum 5 peserta sahaja per sekolah.
        </AlertDescription>
      </Alert>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Registration Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Borang Pendaftaran
            </CardTitle>
            <CardDescription>
              Isi maklumat peserta untuk pendaftaran
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="idNumber">Nombor Kad Pengenalan</Label>
                <Input
                  id="idNumber"
                  placeholder="Contoh: 051234-05-1234"
                  value={formData.idNumber}
                  onChange={(e) => handleInputChange('idNumber', e.target.value)}
                  required
                  disabled={registerParticipant.isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bibNumber">Nombor BIB</Label>
                <Input
                  id="bibNumber"
                  placeholder="Contoh: 101"
                  value={formData.bibNumber}
                  onChange={(e) => handleInputChange('bibNumber', e.target.value)}
                  required
                  disabled={registerParticipant.isPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Nama Atlet</Label>
                <Input
                  id="name"
                  placeholder="Nama penuh atlet"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  required
                  disabled={registerParticipant.isPending}
                />
              </div>

              {isAdmin && (
                <div className="space-y-2">
                  <Label htmlFor="school">Sekolah</Label>
                  <Input
                    id="school"
                    placeholder="Nama sekolah"
                    value={formData.school}
                    onChange={(e) => handleInputChange('school', e.target.value)}
                    required
                    disabled={registerParticipant.isPending}
                  />
                </div>
              )}

              {!isAdmin && userProfile?.schoolName && (
                <div className="space-y-2">
                  <Label>Sekolah</Label>
                  <div className="px-3 py-2 bg-muted rounded-md text-sm">
                    {userProfile.schoolName}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="category">Kategori</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleInputChange('category', value)}
                  disabled={registerParticipant.isPending}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {ATHLETE_CATEGORIES.map((cat) => {
                      const count = getCategoryCount(cat.value);
                      const isFull = count >= 5;
                      return (
                        <SelectItem 
                          key={cat.value} 
                          value={cat.value}
                          disabled={isFull}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span>{cat.label}</span>
                            <Badge 
                              variant={isFull ? "destructive" : count > 0 ? "secondary" : "outline"}
                              className="ml-2"
                            >
                              {count}/5
                            </Badge>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {formData.category && (
                  <p className="text-xs text-muted-foreground">
                    Bilangan peserta berdaftar: {getCategoryCount(formData.category)}/5
                  </p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={registerParticipant.isPending}
              >
                {registerParticipant.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Mendaftar...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Daftar Peserta
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Registration List by Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Senarai Pendaftaran Mengikut Kategori
            </CardTitle>
            <CardDescription>
              {isAdmin 
                ? 'Semua pendaftaran dari semua sekolah'
                : `Pendaftaran dari ${userProfile?.schoolName || 'sekolah anda'}`
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingRegistrations ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : isErrorRegistrations ? (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Ralat Memuatkan Senarai</AlertTitle>
                <AlertDescription className="space-y-3">
                  <p>
                    {errorDetails?.message?.includes('Unauthorized') 
                      ? 'Anda tidak mempunyai kebenaran untuk melihat senarai pendaftaran. Kemungkinan profil anda tidak sepadan dengan sekolah yang betul. Sila log keluar dan log masuk semula untuk menyediakan profil dengan betul.'
                      : 'Gagal memuatkan senarai pendaftaran. Sila cuba lagi.'}
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleRetry}
                    className="mt-2"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Cuba Lagi
                  </Button>
                </AlertDescription>
              </Alert>
            ) : registrations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Tiada pendaftaran lagi</p>
                <p className="text-xs mt-2">Gunakan borang di sebelah untuk mendaftar peserta</p>
              </div>
            ) : (
              <div className="space-y-4">
                {ATHLETE_CATEGORIES.map((cat) => {
                  const categoryAthletes = getAthletesByCategory(cat.value);
                  const count = categoryAthletes.length;
                  
                  if (count === 0) return null;
                  
                  return (
                    <div key={cat.value} className="border border-border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">{cat.label}</h3>
                          <Badge variant={count >= 5 ? "destructive" : "secondary"}>
                            {count}/5
                          </Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePrintCategory(cat.value, cat.label)}
                        >
                          <Printer className="mr-2 h-4 w-4" />
                          Cetak Senarai
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {categoryAthletes.map((athlete, idx) => (
                          <div 
                            key={`${athlete.idNumber}-${idx}`}
                            className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded"
                          >
                            <span className="font-medium">{athlete.name}</span>
                            <div className="flex items-center gap-3 text-muted-foreground">
                              <span>BIB: {athlete.bibNumber}</span>
                              {isAdmin && <span className="text-xs">{athlete.school}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
