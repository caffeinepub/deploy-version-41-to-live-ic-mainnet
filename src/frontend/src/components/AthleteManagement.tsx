import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, UserPlus, Users, Filter, Search } from 'lucide-react';
import { useAddSpecialNeedsAthlete, useGetAllAthletes, useGetAthletesBySchool, useGetAthletesByCategory } from '../hooks/useQueries';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { AthleteCategory, Athlete } from '../backend';
import { toast } from 'sonner';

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

interface AthleteManagementProps {
  isAdmin?: boolean;
}

export default function AthleteManagement({ isAdmin = false }: AthleteManagementProps) {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: allAthletes = [], isLoading: loadingAll } = useGetAllAthletes();
  const getAthletesBySchool = useGetAthletesBySchool();
  const getAthletesByCategory = useGetAthletesByCategory();
  const addAthlete = useAddSpecialNeedsAthlete();

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    idNumber: '',
    bibNumber: '',
    school: userProfile?.schoolName || '',
    category: '' as AthleteCategory | '',
  });

  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredAthletes, setFilteredAthletes] = useState<Athlete[]>([]);

  // Get athletes based on role
  const displayAthletes = isAdmin 
    ? allAthletes.filter(a => a.athleteCategory !== null)
    : filteredAthletes.length > 0 
      ? filteredAthletes 
      : allAthletes.filter(a => a.athleteCategory !== null && a.school === userProfile?.schoolName);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.idNumber || !formData.bibNumber || !formData.school || !formData.category) {
      toast.error('Sila isi semua medan yang diperlukan');
      return;
    }

    try {
      await addAthlete.mutateAsync({
        name: formData.name,
        idNumber: formData.idNumber,
        bibNumber: formData.bibNumber,
        school: formData.school,
        category: formData.category as AthleteCategory,
      });

      toast.success('Atlet berjaya ditambah!');
      setFormData({
        name: '',
        idNumber: '',
        bibNumber: '',
        school: userProfile?.schoolName || '',
        category: '',
      });
      setShowForm(false);
    } catch (error: any) {
      console.error('Add athlete error:', error);
      toast.error(error.message || 'Gagal menambah atlet. Sila cuba lagi.');
    }
  };

  const handleFilterByCategory = async (category: string) => {
    setFilterCategory(category);
    
    if (category === 'all') {
      setFilteredAthletes([]);
      return;
    }

    try {
      const result = await getAthletesByCategory.mutateAsync({
        __kind__: 'athleteCategory',
        athleteCategory: category as AthleteCategory,
      });
      
      // For teachers, filter by school
      if (!isAdmin && userProfile?.schoolName) {
        setFilteredAthletes(result.filter(a => a.school === userProfile.schoolName));
      } else {
        setFilteredAthletes(result);
      }
    } catch (error) {
      console.error('Filter error:', error);
      toast.error('Gagal menapis atlet');
    }
  };

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setFilteredAthletes([]);
      return;
    }

    const lowerSearch = searchTerm.toLowerCase();
    const filtered = allAthletes.filter(a => 
      a.athleteCategory !== null &&
      (a.name.toLowerCase().includes(lowerSearch) ||
       a.idNumber.toLowerCase().includes(lowerSearch) ||
       a.bibNumber.toLowerCase().includes(lowerSearch) ||
       a.school.toLowerCase().includes(lowerSearch)) &&
      (isAdmin || a.school === userProfile?.schoolName)
    );
    
    setFilteredAthletes(filtered);
  };

  const getCategoryLabel = (category: AthleteCategory) => {
    return ATHLETE_CATEGORIES.find(c => c.value === category)?.label || category;
  };

  if (loadingAll) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Pengurusan Atlet</h2>
          <p className="text-muted-foreground">
            Urus maklumat atlet untuk Kejohanan Merentas Desa Pendidikan Khas
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <UserPlus className="h-4 w-4" />
          {showForm ? 'Tutup Borang' : 'Tambah Atlet'}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Tambah Atlet Baharu</CardTitle>
            <CardDescription>
              Masukkan maklumat atlet untuk pendaftaran
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Atlet *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Masukkan nama penuh"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="idNumber">Nombor Kad Pengenalan *</Label>
                  <Input
                    id="idNumber"
                    value={formData.idNumber}
                    onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                    placeholder="Contoh: 010101-01-0001"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bibNumber">BIB Number *</Label>
                  <Input
                    id="bibNumber"
                    value={formData.bibNumber}
                    onChange={(e) => setFormData({ ...formData, bibNumber: e.target.value })}
                    placeholder="Masukkan nombor BIB"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="school">Sekolah *</Label>
                  <Input
                    id="school"
                    value={formData.school}
                    onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                    placeholder="Nama sekolah"
                    disabled={!isAdmin}
                    required
                  />
                  {!isAdmin && (
                    <p className="text-xs text-muted-foreground">
                      Sekolah anda: {userProfile?.schoolName}
                    </p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="category">Kategori *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value as AthleteCategory })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      {ATHLETE_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={addAthlete.isPending}>
                  {addAthlete.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Tambah Atlet
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Senarai Atlet
          </CardTitle>
          <CardDescription>
            {displayAthletes.length} atlet berdaftar
            {!isAdmin && ` dari ${userProfile?.schoolName}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Cari nama, IC, BIB, atau sekolah..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch} variant="outline" className="gap-2">
                <Search className="h-4 w-4" />
                Cari
              </Button>
            </div>

            <div className="flex gap-2">
              <Select value={filterCategory} onValueChange={handleFilterByCategory}>
                <SelectTrigger className="w-[200px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Tapis kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Kategori</SelectItem>
                  {ATHLETE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {(filterCategory !== 'all' || searchTerm) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilterCategory('all');
                    setSearchTerm('');
                    setFilteredAthletes([]);
                  }}
                >
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Athletes Table */}
          {displayAthletes.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>BIB</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>No. Kad Pengenalan</TableHead>
                    {isAdmin && <TableHead>Sekolah</TableHead>}
                    <TableHead>Kategori</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayAthletes.map((athlete) => (
                    <TableRow key={athlete.id.toString()}>
                      <TableCell>
                        <Badge variant="outline">{athlete.bibNumber}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{athlete.name}</TableCell>
                      <TableCell className="font-mono text-sm">{athlete.idNumber}</TableCell>
                      {isAdmin && <TableCell>{athlete.school}</TableCell>}
                      <TableCell>
                        <Badge>
                          {athlete.athleteCategory ? getCategoryLabel(athlete.athleteCategory) : '-'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Alert>
              <Users className="h-4 w-4" />
              <AlertDescription>
                {searchTerm || filterCategory !== 'all'
                  ? 'Tiada atlet dijumpai dengan kriteria carian.'
                  : 'Belum ada atlet didaftarkan. Klik butang "Tambah Atlet" untuk memulakan.'}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
