import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Plus } from 'lucide-react';
import { useAddRaceAthlete } from '../hooks/useQueries';
import { RaceCategory } from '../backend';
import { toast } from 'sonner';

const CATEGORY_LABELS: Record<RaceCategory, string> = {
  [RaceCategory.ldLelakiSenior]: 'LD Lelaki Senior',
  [RaceCategory.ldLelakiJunior]: 'LD Lelaki Junior',
  [RaceCategory.ldPerempuanSenior]: 'LD Perempuan Senior',
  [RaceCategory.ldPerempuanJunior]: 'LD Perempuan Junior',
  [RaceCategory.bl1LelakiTerbuka]: 'BL1 Lelaki Terbuka',
  [RaceCategory.bl1PerempuanTerbuka]: 'BL1 Perempuan Terbuka',
  [RaceCategory.bl2_3LelakiJunior]: 'BL 2/3 Lelaki Junior',
  [RaceCategory.bl2_3LelakiSenior]: 'BL 2/3 Lelaki Senior',
  [RaceCategory.bl2_3PerempuanSenior]: 'BL 2/3 Perempuan Senior',
  [RaceCategory.bl2_3PerempuanJunior]: 'BL 2/3 Perempuan Junior',
  [RaceCategory.bdLelakiJunior]: 'BD Lelaki Junior',
  [RaceCategory.bdPerempuanJunior]: 'BD Perempuan Junior',
  [RaceCategory.bdLelakiSenior]: 'BD Lelaki Senior',
  [RaceCategory.bdPerempuanSenior]: 'BD Perempuan Senior',
};

export default function AthleteInputForm() {
  const [name, setName] = useState('');
  const [school, setSchool] = useState('');
  const [category, setCategory] = useState<RaceCategory | ''>('');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');

  const addAthlete = useAddRaceAthlete();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !school || !category || !minutes || !seconds) {
      toast.error('Sila lengkapkan semua maklumat');
      return;
    }

    const totalSeconds = parseInt(minutes) * 60 + parseInt(seconds);

    try {
      await addAthlete.mutateAsync({
        name,
        school,
        category: category as RaceCategory,
        runningTime: BigInt(totalSeconds),
      });

      toast.success('Data atlet berjaya ditambah');
      
      // Reset form
      setName('');
      setSchool('');
      setCategory('');
      setMinutes('');
      setSeconds('');
    } catch (error) {
      toast.error('Gagal menambah data atlet');
      console.error(error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tambah Data Atlet</CardTitle>
        <CardDescription>
          Masukkan maklumat atlet dan masa larian untuk pengiraan ranking automatik
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Atlet</Label>
              <Input
                id="name"
                placeholder="Masukkan nama atlet"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="school">Nama Sekolah</Label>
              <Input
                id="school"
                placeholder="Masukkan nama sekolah"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="category">Kategori</Label>
              <Select value={category} onValueChange={(value) => setCategory(value as RaceCategory)}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="minutes">Masa (Minit)</Label>
              <Input
                id="minutes"
                type="number"
                min="0"
                placeholder="0"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seconds">Masa (Saat)</Label>
              <Input
                id="seconds"
                type="number"
                min="0"
                max="59"
                placeholder="0"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                required
              />
            </div>
          </div>

          <Button type="submit" disabled={addAthlete.isPending} className="w-full md:w-auto">
            {addAthlete.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Menambah...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Tambah Atlet
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
