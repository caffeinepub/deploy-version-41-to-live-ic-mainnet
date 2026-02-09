import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Printer, Trophy } from 'lucide-react';
import { useGetAthletes } from '../hooks/useQueries';
import { RaceCategory, Athlete } from '../backend';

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

function formatTime(seconds: bigint): string {
  const totalSeconds = Number(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getMedalBadge(position: number) {
  if (position === 1) {
    return <Badge className="bg-yellow-500 hover:bg-yellow-600">🥇 Emas</Badge>;
  } else if (position === 2) {
    return <Badge className="bg-gray-400 hover:bg-gray-500">🥈 Perak</Badge>;
  } else if (position === 3) {
    return <Badge className="bg-amber-600 hover:bg-amber-700">🥉 Gangsa</Badge>;
  }
  return null;
}

export default function IndividualResults() {
  const [selectedCategory, setSelectedCategory] = useState<RaceCategory | ''>('');
  const { data: allAthletes = [], isLoading } = useGetAthletes();

  const filteredAthletes = selectedCategory
    ? allAthletes.filter((a) => a.raceCategory === selectedCategory && a.runningTime !== undefined)
    : [];

  const sortedAthletes = [...filteredAthletes].sort((a, b) => {
    return Number(a.runningTime!) - Number(b.runningTime!);
  });

  const top10Athletes = sortedAthletes.slice(0, 10);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Keputusan Individu</CardTitle>
          <CardDescription>
            Pilih kategori untuk melihat ranking 10 teratas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="flex-1 space-y-2">
              <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as RaceCategory)}>
                <SelectTrigger>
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
            {selectedCategory && top10Athletes.length > 0 && (
              <Button onClick={handlePrint} variant="outline">
                <Printer className="h-4 w-4 mr-2" />
                Cetak Keputusan
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && selectedCategory && (
        <Card>
          <CardHeader className="print:border-b">
            <div className="flex items-center gap-3">
              <Trophy className="h-6 w-6 text-primary print:text-black" />
              <div>
                <CardTitle className="text-xl">
                  {CATEGORY_LABELS[selectedCategory as RaceCategory]}
                </CardTitle>
                <CardDescription className="print:text-gray-600">
                  Keputusan Merentas Desa PPKI Tuaran
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {top10Athletes.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Trophy className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Tiada data atlet untuk kategori ini</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Kedudukan</TableHead>
                    <TableHead>Nama Atlet</TableHead>
                    <TableHead>Sekolah</TableHead>
                    <TableHead className="w-32">Masa</TableHead>
                    <TableHead className="w-32 print:hidden">Pingat</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {top10Athletes.map((athlete, index) => (
                    <TableRow key={athlete.id.toString()}>
                      <TableCell className="font-bold text-lg">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-medium">{athlete.name}</TableCell>
                      <TableCell>{athlete.school}</TableCell>
                      <TableCell className="font-mono font-semibold">
                        {athlete.runningTime !== undefined ? formatTime(athlete.runningTime) : '-'}
                      </TableCell>
                      <TableCell className="print:hidden">
                        {getMedalBadge(index + 1)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
