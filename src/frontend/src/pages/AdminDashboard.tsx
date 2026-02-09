import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, School, FileText, Loader2, Download, Trophy, FileDown, Users, UserPlus, Share2, Check, ClipboardList } from 'lucide-react';
import { useGetAllSchools, useSearchSchools, useDownloadFormTemplate, useGeneratePublicShareLink } from '../hooks/useQueries';
import { CustomDocumentType } from '../backend';
import SchoolDocumentsView from '../components/SchoolDocumentsView';
import RaceResultsSection from '../components/RaceResultsSection';
import AthleteManagement from '../components/AthleteManagement';
import ParticipantRegistration from '../components/ParticipantRegistration';
import AdminRegistrationsReview from '../components/AdminRegistrationsReview';
import { toast } from 'sonner';

const DOCUMENT_TYPE_LABELS: Record<CustomDocumentType, string> = {
  [CustomDocumentType.borangR01]: 'Borang R01',
  [CustomDocumentType.borangM01]: 'Borang M01',
  [CustomDocumentType.salinanKadPengenalan]: 'Salinan Kad Pengenalan',
  [CustomDocumentType.salinanKadOKU]: 'Salinan Kad OKU',
  [CustomDocumentType.borangDeklarasiKesihatan]: 'Borang Deklarasi Kesihatan',
  [CustomDocumentType.borangKebenaranVideo]: 'Borang Kebenaran Video',
  [CustomDocumentType.borangKebenaranKenderaanGuru]: 'Borang Kebenaran Kenderaan Guru',
};

const ALL_FORM_TYPES = [
  { key: CustomDocumentType.borangR01, label: 'Borang R01' },
  { key: CustomDocumentType.borangM01, label: 'Borang M01' },
  { key: CustomDocumentType.borangDeklarasiKesihatan, label: 'Borang Deklarasi Kesihatan' },
  { key: CustomDocumentType.borangKebenaranVideo, label: 'Borang Kebenaran Video' },
  { key: CustomDocumentType.borangKebenaranKenderaanGuru, label: 'Borang Kebenaran Kenderaan Guru' },
];

export default function AdminDashboard() {
  const { data: allSchools = [], isLoading } = useGetAllSchools();
  const searchSchools = useSearchSchools();
  const downloadTemplate = useDownloadFormTemplate();
  const generateShareLink = useGeneratePublicShareLink();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState<bigint | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      await searchSchools.mutateAsync(searchTerm.trim());
    }
  };

  const handleDownloadTemplate = async (formType: CustomDocumentType) => {
    try {
      await downloadTemplate.mutateAsync(formType);
      toast.success('Template DOCX berjaya dimuat turun!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Gagal memuat turun template. Sila cuba lagi.');
    }
  };

  const handleGenerateShareLink = async () => {
    try {
      const token = await generateShareLink.mutateAsync();
      const shareUrl = `${window.location.origin}/public?token=${token}`;
      
      // Copy to clipboard
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Pautan kongsian berjaya disalin ke papan keratan!');
      
      // Reset copied state after 3 seconds
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      console.error('Share link error:', error);
      toast.error('Gagal menjana pautan kongsian. Sila cuba lagi.');
    }
  };

  const displaySchools = searchSchools.data || allSchools;
  const selectedSchool = displaySchools.find(s => s.id === selectedSchoolId);

  // Calculate statistics
  const totalSchools = allSchools.length;
  const totalDocuments = allSchools.reduce((sum, school) => sum + school.documents.length, 0);
  const schoolsWithAllDocs = allSchools.filter(school => {
    const docTypes = new Set(school.documents.map(d => d.documentType));
    return docTypes.size === 7;
  }).length;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard Pentadbir</h1>
          <p className="text-muted-foreground">
            Kejohanan Merentas Desa Pendidikan Khas Daerah Tuaran 2026
          </p>
        </div>
        <Button 
          onClick={handleGenerateShareLink}
          disabled={generateShareLink.isPending}
          className="gap-2"
          variant="outline"
        >
          {generateShareLink.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
          {copied ? 'Disalin!' : 'Salin Pautan Kongsian'}
        </Button>
      </div>

      <Tabs defaultValue="registration" className="w-full">
        <TabsList className="grid w-full max-w-4xl grid-cols-5 mb-8">
          <TabsTrigger value="registration" className="gap-2">
            <UserPlus className="h-4 w-4" />
            Pendaftaran
          </TabsTrigger>
          <TabsTrigger value="review" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Semakan
          </TabsTrigger>
          <TabsTrigger value="documents" className="gap-2">
            <FileText className="h-4 w-4" />
            Dokumen
          </TabsTrigger>
          <TabsTrigger value="athletes" className="gap-2">
            <Users className="h-4 w-4" />
            Atlet
          </TabsTrigger>
          <TabsTrigger value="race-results" className="gap-2">
            <Trophy className="h-4 w-4" />
            Keputusan
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registration">
          <ParticipantRegistration isAdmin={true} />
        </TabsContent>

        <TabsContent value="review">
          <AdminRegistrationsReview />
        </TabsContent>

        <TabsContent value="documents" className="space-y-8">
          {/* Template Download Card */}
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileDown className="h-5 w-5" />
                Muat Turun Template Borang DOCX
              </CardTitle>
              <CardDescription>
                Muat turun template asal untuk semua jenis borang dalam format DOCX yang boleh diedit
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {ALL_FORM_TYPES.map((form) => (
                  <Button 
                    key={form.key}
                    onClick={() => handleDownloadTemplate(form.key)}
                    disabled={downloadTemplate.isPending}
                    variant="outline"
                    className="gap-2 justify-start"
                  >
                    {downloadTemplate.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileDown className="h-4 w-4" />
                    )}
                    {form.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Statistics Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Jumlah Sekolah</CardTitle>
                <School className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalSchools}</div>
                <p className="text-xs text-muted-foreground">
                  Sekolah berdaftar
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Jumlah Dokumen</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalDocuments}</div>
                <p className="text-xs text-muted-foreground">
                  Dokumen dimuat naik
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sekolah Lengkap</CardTitle>
                <Download className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{schoolsWithAllDocs}</div>
                <p className="text-xs text-muted-foreground">
                  Semua 7 dokumen lengkap
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search Section */}
          <Card>
            <CardHeader>
              <CardTitle>Cari Sekolah</CardTitle>
              <CardDescription>
                Cari sekolah mengikut nama untuk melihat dokumen mereka
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Masukkan nama sekolah..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch} disabled={searchSchools.isPending}>
                  {searchSchools.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Cari
                    </>
                  )}
                </Button>
                {searchSchools.data && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchTerm('');
                      searchSchools.reset();
                    }}
                  >
                    Reset
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Schools List and Details */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Schools List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Senarai Sekolah</CardTitle>
                <CardDescription>
                  {displaySchools.length} sekolah dijumpai
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {displaySchools.map((school) => {
                    const docTypes = new Set(school.documents.map(d => d.documentType));
                    const isComplete = docTypes.size === 7;
                    
                    return (
                      <button
                        key={school.id.toString()}
                        onClick={() => setSelectedSchoolId(school.id)}
                        className={`w-full text-left p-4 rounded-lg border transition-colors ${
                          selectedSchoolId === school.id
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card hover:bg-muted border-border'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{school.name}</p>
                            <p className={`text-sm ${
                              selectedSchoolId === school.id 
                                ? 'text-primary-foreground/80' 
                                : 'text-muted-foreground'
                            }`}>
                              {school.documents.length} dokumen
                            </p>
                          </div>
                          <Badge 
                            variant={isComplete ? "default" : "outline"}
                            className="shrink-0"
                          >
                            {docTypes.size}/7
                          </Badge>
                        </div>
                      </button>
                    );
                  })}
                  
                  {displaySchools.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <School className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>Tiada sekolah dijumpai</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* School Details */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {selectedSchool ? selectedSchool.name : 'Pilih Sekolah'}
                </CardTitle>
                <CardDescription>
                  {selectedSchool 
                    ? `${selectedSchool.documents.length} dokumen dimuat naik`
                    : 'Pilih sekolah dari senarai untuk melihat dokumen'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedSchool ? (
                  <SchoolDocumentsView school={selectedSchool} />
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Pilih sekolah untuk melihat dokumen mereka</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="athletes">
          <AthleteManagement isAdmin={true} />
        </TabsContent>

        <TabsContent value="race-results">
          <RaceResultsSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}
