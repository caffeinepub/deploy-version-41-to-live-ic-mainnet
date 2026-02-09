import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, RefreshCw, AlertCircle, CheckCircle2, Users } from 'lucide-react';
import { useGetAllRegistrations } from '../hooks/useQueries';
import { AthleteCategory } from '../backend';

const ATHLETE_CATEGORIES = [
  { value: 'all', label: 'Semua Kategori' },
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

export default function AdminRegistrationsReview() {
  const { data: registrations = [], isLoading, isError, error, refetch } = useGetAllRegistrations();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSchool, setSelectedSchool] = useState<string>('all');

  // Get unique schools
  const schools = Array.from(new Set(registrations.map(r => r.school))).sort();

  // Filter registrations
  const filteredRegistrations = registrations.filter(reg => {
    const categoryMatch = selectedCategory === 'all' || reg.category === selectedCategory;
    const schoolMatch = selectedSchool === 'all' || reg.school === selectedSchool;
    return categoryMatch && schoolMatch;
  });

  // Group by category for statistics
  const categoryStats = ATHLETE_CATEGORIES.slice(1).map(cat => {
    const count = registrations.filter(r => r.category === cat.value).length;
    return { category: cat.label, count };
  });

  // Group by school for statistics
  const schoolStats = schools.map(school => {
    const count = registrations.filter(r => r.school === school).length;
    return { school, count };
  });

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Ralat Memuatkan Data</AlertTitle>
        <AlertDescription className="space-y-3">
          <p>{error?.message || 'Gagal memuatkan senarai pendaftaran. Sila cuba lagi.'}</p>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Cuba Lagi
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Semakan Pendaftaran Peserta</h2>
          <p className="text-muted-foreground">
            Senarai lengkap semua pendaftaran peserta dari semua sekolah
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" size="sm">
          <RefreshCw className="mr-2 h-4 w-4" />
          Muat Semula
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jumlah Pendaftaran</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{registrations.length}</div>
            <p className="text-xs text-muted-foreground">Peserta berdaftar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jumlah Sekolah</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schools.length}</div>
            <p className="text-xs text-muted-foreground">Sekolah menyertai</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kategori Aktif</CardTitle>
            <Badge className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {categoryStats.filter(c => c.count > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">Daripada 12 kategori</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Tapis Senarai</CardTitle>
          <CardDescription>Tapis pendaftaran mengikut kategori dan sekolah</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Kategori</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {ATHLETE_CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Sekolah</label>
              <Select value={selectedSchool} onValueChange={setSelectedSchool}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih sekolah" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Sekolah</SelectItem>
                  {schools.map(school => (
                    <SelectItem key={school} value={school}>
                      {school}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Senarai Pendaftaran</CardTitle>
          <CardDescription>
            Menunjukkan {filteredRegistrations.length} daripada {registrations.length} pendaftaran
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRegistrations.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Tiada pendaftaran dijumpai</p>
              <p className="text-xs mt-2">Cuba ubah penapis atau tunggu pendaftaran baru</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">Bil</TableHead>
                    <TableHead>Nama Peserta</TableHead>
                    <TableHead>Nombor BIB</TableHead>
                    <TableHead>Nombor K/P</TableHead>
                    <TableHead>Sekolah</TableHead>
                    <TableHead>Kategori</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.map((reg, index) => {
                    const categoryLabel = ATHLETE_CATEGORIES.find(
                      c => c.value === reg.category
                    )?.label || reg.category;

                    return (
                      <TableRow key={`${reg.idNumber}-${reg.school}-${index}`}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell className="font-medium">{reg.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{reg.bibNumber}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {reg.idNumber}
                        </TableCell>
                        <TableCell className="text-sm">{reg.school}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{categoryLabel}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Statistik Mengikut Kategori</CardTitle>
          <CardDescription>Bilangan peserta berdaftar untuk setiap kategori</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {categoryStats.map(stat => (
              <div
                key={stat.category}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <span className="text-sm font-medium">{stat.category}</span>
                <Badge variant={stat.count >= 5 ? 'destructive' : stat.count > 0 ? 'default' : 'outline'}>
                  {stat.count}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* School Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Statistik Mengikut Sekolah</CardTitle>
          <CardDescription>Bilangan peserta berdaftar untuk setiap sekolah</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {schoolStats.map(stat => (
              <div
                key={stat.school}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <span className="text-sm font-medium">{stat.school}</span>
                <Badge variant="default">{stat.count} peserta</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
