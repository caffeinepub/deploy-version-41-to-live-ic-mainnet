import { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Printer, Medal, Trophy } from 'lucide-react';
import { useGetAthletes } from '../hooks/useQueries';
import { RaceCategory } from '../backend';

interface SchoolMedals {
  school: string;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
}

export default function TeamResults() {
  const { data: allAthletes = [], isLoading } = useGetAthletes();

  const teamStandings = useMemo(() => {
    const schoolMedals = new Map<string, SchoolMedals>();

    // Filter only race athletes with running time
    const raceAthletes = allAthletes.filter(a => a.raceCategory !== undefined && a.runningTime !== undefined);

    // Group athletes by race category
    const categorizedAthletes = new Map<RaceCategory, typeof raceAthletes>();
    raceAthletes.forEach((athlete) => {
      const category = athlete.raceCategory!;
      if (!categorizedAthletes.has(category)) {
        categorizedAthletes.set(category, []);
      }
      categorizedAthletes.get(category)!.push(athlete);
    });

    // Calculate medals for each category
    categorizedAthletes.forEach((athletes) => {
      const sorted = [...athletes].sort((a, b) => Number(a.runningTime!) - Number(b.runningTime!));

      sorted.forEach((athlete, index) => {
        if (index >= 3) return; // Only top 3 get medals

        if (!schoolMedals.has(athlete.school)) {
          schoolMedals.set(athlete.school, {
            school: athlete.school,
            gold: 0,
            silver: 0,
            bronze: 0,
            total: 0,
          });
        }

        const medals = schoolMedals.get(athlete.school)!;
        if (index === 0) medals.gold++;
        else if (index === 1) medals.silver++;
        else if (index === 2) medals.bronze++;
        medals.total++;
      });
    });

    // Convert to array and sort
    const standings = Array.from(schoolMedals.values()).sort((a, b) => {
      if (b.gold !== a.gold) return b.gold - a.gold;
      if (b.silver !== a.silver) return b.silver - a.silver;
      if (b.bronze !== a.bronze) return b.bronze - a.bronze;
      return 0;
    });

    return standings;
  }, [allAthletes]);

  const handlePrint = () => {
    window.print();
  };

  const getPositionBadge = (position: number) => {
    if (position === 1) {
      return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-lg px-4 py-1">🏆 Johan</Badge>;
    } else if (position === 2) {
      return <Badge className="bg-gray-400 hover:bg-gray-500 text-lg px-4 py-1">🥈 Naib Johan</Badge>;
    } else if (position === 3) {
      return <Badge className="bg-amber-600 hover:bg-amber-700 text-lg px-4 py-1">🥉 Ketiga</Badge>;
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Juara Berkumpulan</CardTitle>
          <CardDescription>
            Ranking pasukan berdasarkan jumlah pingat yang dimenangi
          </CardDescription>
        </CardHeader>
        <CardContent>
          {teamStandings.length > 0 && (
            <Button onClick={handlePrint} variant="outline">
              <Printer className="h-4 w-4 mr-2" />
              Cetak Keputusan
            </Button>
          )}
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && (
        <Card>
          <CardHeader className="print:border-b">
            <div className="flex items-center gap-3">
              <Medal className="h-6 w-6 text-primary print:text-black" />
              <div>
                <CardTitle className="text-xl">Keputusan Juara Berkumpulan</CardTitle>
                <CardDescription className="print:text-gray-600">
                  Keputusan Merentas Desa PPKI Tuaran
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {teamStandings.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Trophy className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>Tiada data keputusan berkumpulan</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Kedudukan</TableHead>
                    <TableHead>Sekolah</TableHead>
                    <TableHead className="text-center w-24">🥇 Emas</TableHead>
                    <TableHead className="text-center w-24">🥈 Perak</TableHead>
                    <TableHead className="text-center w-24">🥉 Gangsa</TableHead>
                    <TableHead className="text-center w-24">Jumlah</TableHead>
                    <TableHead className="w-40 print:hidden">Anugerah</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamStandings.map((team, index) => (
                    <TableRow key={team.school} className={index < 3 ? 'bg-muted/50' : ''}>
                      <TableCell className="font-bold text-xl">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-semibold text-lg">{team.school}</TableCell>
                      <TableCell className="text-center font-bold text-yellow-600 dark:text-yellow-400">
                        {team.gold}
                      </TableCell>
                      <TableCell className="text-center font-bold text-gray-600 dark:text-gray-400">
                        {team.silver}
                      </TableCell>
                      <TableCell className="text-center font-bold text-amber-700 dark:text-amber-500">
                        {team.bronze}
                      </TableCell>
                      <TableCell className="text-center font-bold text-lg">
                        {team.total}
                      </TableCell>
                      <TableCell className="print:hidden">
                        {getPositionBadge(index + 1)}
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
