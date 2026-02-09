import { SchoolView, CustomDocumentType } from '../backend';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import DocumentList from './DocumentList';

const DOCUMENT_TYPES = [
  { key: CustomDocumentType.borangR01, label: 'Borang R01' },
  { key: CustomDocumentType.borangM01, label: 'Borang M01' },
  { key: CustomDocumentType.salinanKadPengenalan, label: 'Kad Pengenalan' },
  { key: CustomDocumentType.salinanKadOKU, label: 'Kad OKU' },
  { key: CustomDocumentType.borangDeklarasiKesihatan, label: 'Deklarasi Kesihatan' },
  { key: CustomDocumentType.borangKebenaranVideo, label: 'Kebenaran Video' },
  { key: CustomDocumentType.borangKebenaranKenderaanGuru, label: 'Kebenaran Kenderaan' },
];

interface SchoolDocumentsViewProps {
  school: SchoolView;
}

export default function SchoolDocumentsView({ school }: SchoolDocumentsViewProps) {
  const getDocumentsByType = (type: CustomDocumentType) => {
    return school.documents.filter(doc => doc.documentType === type);
  };

  return (
    <Tabs defaultValue={CustomDocumentType.borangR01} className="space-y-4">
      <TabsList className="grid w-full grid-cols-2 lg:grid-cols-7 h-auto">
        {DOCUMENT_TYPES.map((type) => {
          const docs = getDocumentsByType(type.key);
          return (
            <TabsTrigger 
              key={type.key} 
              value={type.key}
              className="flex flex-col items-start gap-1 py-3 px-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <span className="font-medium text-xs">{type.label}</span>
              <Badge 
                variant={docs.length > 0 ? "default" : "outline"}
                className="text-xs"
              >
                {docs.length > 0 ? (
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                ) : (
                  <AlertCircle className="h-3 w-3 mr-1" />
                )}
                {docs.length}
              </Badge>
            </TabsTrigger>
          );
        })}
      </TabsList>

      {DOCUMENT_TYPES.map((type) => (
        <TabsContent key={type.key} value={type.key}>
          <DocumentList documents={getDocumentsByType(type.key)} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
