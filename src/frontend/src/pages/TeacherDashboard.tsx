import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, UserPlus, Loader2, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AthleteManagement from '../components/AthleteManagement';
import ParticipantRegistration from '../components/ParticipantRegistration';
import { useGetMySchoolDocuments } from '../hooks/useQueries';
import DocumentList from '../components/DocumentList';
import { CustomDocumentType } from '../backend';

const DOCUMENT_TYPES = [
  { key: CustomDocumentType.borangR01, label: 'Borang R01' },
  { key: CustomDocumentType.borangM01, label: 'Borang M01' },
  { key: CustomDocumentType.salinanKadPengenalan, label: 'Kad Pengenalan' },
  { key: CustomDocumentType.salinanKadOKU, label: 'Kad OKU' },
  { key: CustomDocumentType.borangDeklarasiKesihatan, label: 'Deklarasi Kesihatan' },
  { key: CustomDocumentType.borangKebenaranVideo, label: 'Kebenaran Video' },
  { key: CustomDocumentType.borangKebenaranKenderaanGuru, label: 'Kebenaran Kenderaan' },
];

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState('registration');
  const { data: myDocuments = [], isLoading: documentsLoading } = useGetMySchoolDocuments();

  const getDocumentsByType = (type: CustomDocumentType) => {
    return myDocuments.filter(doc => doc.documentType === type);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Panel Guru</h1>
        <p className="text-muted-foreground">
          Urus pendaftaran peserta, dokumen sekolah, dan atlet untuk sekolah anda
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="registration" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Pendaftaran Peserta</span>
            <span className="sm:hidden">Peserta</span>
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Borang Digital</span>
            <span className="sm:hidden">Borang</span>
          </TabsTrigger>
          <TabsTrigger value="athletes" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Pengurusan Atlet</span>
            <span className="sm:hidden">Atlet</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registration" className="space-y-6">
          <ParticipantRegistration isAdmin={false} />
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Borang Digital Sekolah
              </CardTitle>
              <CardDescription>
                Dokumen yang telah dimuat naik untuk sekolah anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              {documentsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : myDocuments.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Tiada dokumen dijumpai untuk sekolah anda. Sila muat naik dokumen yang diperlukan.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-6">
                  {DOCUMENT_TYPES.map((type) => {
                    const docs = getDocumentsByType(type.key);
                    if (docs.length === 0) return null;
                    
                    return (
                      <div key={type.key} className="space-y-3">
                        <h3 className="font-semibold text-lg text-foreground border-b pb-2">
                          {type.label}
                        </h3>
                        <DocumentList documents={docs} />
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="athletes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Pengurusan Atlet Sekolah
              </CardTitle>
              <CardDescription>
                Tambah dan urus atlet pendidikan khas dari sekolah anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AthleteManagement isAdmin={false} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
