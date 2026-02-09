import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus, Trophy, Medal } from 'lucide-react';
import AthleteInputForm from './AthleteInputForm';
import IndividualResults from './IndividualResults';
import TeamResults from './TeamResults';

export default function RaceResultsSection() {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="input" className="w-full">
        <TabsList className="grid w-full max-w-2xl grid-cols-3">
          <TabsTrigger value="input" className="gap-2">
            <UserPlus className="h-4 w-4" />
            Input Data Atlet
          </TabsTrigger>
          <TabsTrigger value="individual" className="gap-2">
            <Trophy className="h-4 w-4" />
            Keputusan Individu
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-2">
            <Medal className="h-4 w-4" />
            Juara Berkumpulan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="mt-6">
          <AthleteInputForm />
        </TabsContent>

        <TabsContent value="individual" className="mt-6">
          <IndividualResults />
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <TeamResults />
        </TabsContent>
      </Tabs>
    </div>
  );
}
