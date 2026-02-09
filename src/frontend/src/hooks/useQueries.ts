import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { UserProfile, CustomDocumentType, SchoolId, DocumentId, ExternalBlob, Role, RaceInput, RaceCategory, UpdatedM01FormData, SpecialNeedsAthleteInput, AthleteCategory, AltCategoryType, Athlete, RegistrationInput, ShareToken, PublicDashboardData } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetCallerUserRole() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['currentUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { role: Role; schoolName: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(params.role, params.schoolName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['currentUserRole'] });
    },
  });
}

// School Queries
export function useCreateSchool() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSchool(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mySchoolDocuments'] });
    },
  });
}

// Document Queries
export function useGetMySchoolDocuments() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['mySchoolDocuments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMySchoolDocuments();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useUploadDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      schoolId,
      documentType,
      name,
      blob,
    }: {
      schoolId: SchoolId;
      documentType: CustomDocumentType;
      name: string;
      blob: ExternalBlob;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadDocument(schoolId, documentType, name, blob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mySchoolDocuments'] });
      queryClient.invalidateQueries({ queryKey: ['allSchools'] });
    },
  });
}

// Download Document with proper role-based access control
export function useDownloadDocument() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (documentId: DocumentId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.downloadDocument({ documentId });
    },
  });
}

// Download all form templates - Updated with new M01 template
export function useDownloadFormTemplate() {
  return useMutation({
    mutationFn: async (formType: CustomDocumentType) => {
      const templateMap: Record<string, string> = {
        [CustomDocumentType.borangR01]: '05042025 - BORANG PENDAFTARAN R01 - PENDIDIKAN KHAS  - KMD.docx',
        [CustomDocumentType.borangM01]: '05042025 - BORANG PENDAFTARAN M01 - PENDIDIKAN KHAS - KMD-1.docx',
        [CustomDocumentType.borangDeklarasiKesihatan]: '05042025 - BORANG DEKLARASI KESIHATAN PENDIDIKAN KHAS.docx',
        [CustomDocumentType.borangKebenaranVideo]: 'BORANG KEBENARAN MENGAMBIL GAMBAR-VIDEO.docx',
        [CustomDocumentType.borangKebenaranKenderaanGuru]: 'BORANG KEBENARAN PENGGUNAN KENDERAN SENDIRI OLEH GURU.docx',
      };

      const fileName = templateMap[formType];
      if (!fileName) {
        throw new Error('Template tidak dijumpai untuk jenis borang ini');
      }

      // Create a link element and trigger download
      const link = document.createElement('a');
      link.href = `/assets/${fileName}`;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
  });
}

// M01 Form Queries
export function useGetM01Form() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (schoolId: SchoolId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getM01Form(schoolId);
    },
  });
}

export function useSaveM01Form() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ schoolId, formData }: { schoolId: SchoolId; formData: UpdatedM01FormData }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveM01Form(schoolId, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mySchoolDocuments'] });
      queryClient.invalidateQueries({ queryKey: ['allSchools'] });
      queryClient.invalidateQueries({ queryKey: ['formSubmissions'] });
    },
  });
}

// Generic Form Submission Hooks (localStorage-based until backend is ready)
export function useGetFormSubmissions() {
  return useQuery({
    queryKey: ['formSubmissions'],
    queryFn: () => {
      const r01 = JSON.parse(localStorage.getItem('borangR01_submissions') || '[]');
      const deklarasi = JSON.parse(localStorage.getItem('borangDeklarasiKesihatan_submissions') || '[]');
      const video = JSON.parse(localStorage.getItem('borangKebenaranVideo_submissions') || '[]');
      const kenderaan = JSON.parse(localStorage.getItem('borangKebenaranKenderaanGuru_submissions') || '[]');
      
      return {
        r01,
        deklarasiKesihatan: deklarasi,
        kebenaranVideo: video,
        kebenaranKenderaanGuru: kenderaan,
      };
    },
  });
}

export function useSaveFormSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ formType, formData }: { formType: string; formData: any }) => {
      const storageKey = `${formType}_submissions`;
      const submissions = JSON.parse(localStorage.getItem(storageKey) || '[]');
      
      submissions.push({
        ...formData,
        submittedAt: new Date().toISOString(),
        status: 'submitted',
      });
      
      localStorage.setItem(storageKey, JSON.stringify(submissions));
      localStorage.removeItem(`${formType}_draft`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formSubmissions'] });
    },
  });
}

// Admin Queries
export function useGetAllSchools() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['allSchools'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllSchools();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Client-side school search (filtering getAllSchools results)
export function useSearchSchools() {
  const { data: allSchools = [] } = useGetAllSchools();

  return useMutation({
    mutationFn: async (searchTerm: string) => {
      // Filter schools client-side based on search term
      const lowerSearchTerm = searchTerm.toLowerCase();
      return allSchools.filter(school => 
        school.name.toLowerCase().includes(lowerSearchTerm)
      );
    },
  });
}

// Race Management Queries (Merentas Desa)
export function useAddRaceAthlete() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RaceInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addRaceAthlete(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['athletes'] });
      queryClient.invalidateQueries({ queryKey: ['raceAthletes'] });
    },
  });
}

// Special Needs Athlete Management Queries
export function useAddSpecialNeedsAthlete() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SpecialNeedsAthleteInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addSpecialNeedsAthlete(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['specialNeedsAthletes'] });
      queryClient.invalidateQueries({ queryKey: ['mySchoolAthletes'] });
      queryClient.invalidateQueries({ queryKey: ['allAthletes'] });
    },
  });
}

export function useGetAllAthletes() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Athlete[]>({
    queryKey: ['allAthletes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAthletes();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAthletesBySchool() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (school: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAthletesBySchool(school);
    },
  });
}

export function useGetAthletesByCategory() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (category: AltCategoryType) => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAthletesByCategory(category);
    },
  });
}

export function useGetAthleteStatistics() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['athleteStatistics'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAthleteStatistics();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Participant Registration Queries - FIXED with comprehensive invalidation
export function useRegisterParticipant() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegistrationInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerParticipant(input);
    },
    onSuccess: (_, variables) => {
      // Invalidate ALL registration-related queries to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
      queryClient.invalidateQueries({ queryKey: ['registrationsBySchool'] });
      // Also invalidate the specific school query
      queryClient.invalidateQueries({ queryKey: ['registrationsBySchool', variables.school] });
    },
  });
}

export function useGetAllRegistrations() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['allRegistrations'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllRegistrations();
    },
    enabled: !!actor && !actorFetching,
    retry: 1,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
}

// FIXED: Proper query hook with error handling for teacher school-scoped registrations
export function useGetRegistrationsBySchool(schoolName: string | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['registrationsBySchool', schoolName],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      if (!schoolName) throw new Error('School name is required');
      return actor.getRegistrationsBySchool(schoolName);
    },
    enabled: !!actor && !actorFetching && !!schoolName,
    retry: 1,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });
}

// Public Share Link Queries
export function useGeneratePublicShareLink() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.generatePublicShareLink();
    },
  });
}

export function useGetPublicDashboardData(shareToken: ShareToken | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PublicDashboardData>({
    queryKey: ['publicDashboardData', shareToken],
    queryFn: async () => {
      if (!actor || !shareToken) throw new Error('Share token required');
      return actor.getPublicDashboardData(shareToken);
    },
    enabled: !!actor && !actorFetching && !!shareToken,
    refetchInterval: 30000, // Refresh every 30 seconds for live data
  });
}

// Legacy race queries (for backward compatibility)
export function useGetAthletes() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['athletes'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAthletes();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetTopAthletesByCategory() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (category: RaceCategory) => {
      if (!actor) throw new Error('Actor not available');
      const allAthletes = await actor.getAllAthletes();
      // Filter by race category and sort by running time
      const filtered = allAthletes
        .filter(a => a.raceCategory && a.raceCategory === category && a.runningTime !== undefined)
        .sort((a, b) => Number(a.runningTime!) - Number(b.runningTime!))
        .slice(0, 10);
      return filtered;
    },
  });
}

export function useGetTeamResults() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['teamResults'],
    queryFn: async () => {
      if (!actor) return [];
      const allAthletes = await actor.getAllAthletes();
      
      // Calculate team results based on medals
      const schoolMedals: Record<string, { gold: number; silver: number; bronze: number }> = {};
      
      // Group by race category
      const categories = new Set(allAthletes.filter(a => a.raceCategory).map(a => a.raceCategory!));
      
      categories.forEach(category => {
        const categoryAthletes = allAthletes
          .filter(a => a.raceCategory === category && a.runningTime !== undefined)
          .sort((a, b) => Number(a.runningTime!) - Number(b.runningTime!));
        
        // Award medals to top 3
        categoryAthletes.slice(0, 3).forEach((athlete, index) => {
          if (!schoolMedals[athlete.school]) {
            schoolMedals[athlete.school] = { gold: 0, silver: 0, bronze: 0 };
          }
          
          if (index === 0) schoolMedals[athlete.school].gold++;
          else if (index === 1) schoolMedals[athlete.school].silver++;
          else if (index === 2) schoolMedals[athlete.school].bronze++;
        });
      });
      
      // Convert to array and sort
      return Object.entries(schoolMedals)
        .map(([school, medals], index) => ({
          id: BigInt(index),
          school,
          ...medals,
        }))
        .sort((a, b) => {
          if (b.gold !== a.gold) return b.gold - a.gold;
          if (b.silver !== a.silver) return b.silver - a.silver;
          return b.bronze - a.bronze;
        });
    },
    enabled: !!actor && !actorFetching,
  });
}
