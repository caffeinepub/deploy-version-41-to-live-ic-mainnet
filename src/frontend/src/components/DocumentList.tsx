import { DocumentMetadata } from '../backend';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download, Loader2 } from 'lucide-react';
import { useDownloadDocument } from '../hooks/useQueries';
import { toast } from 'sonner';
import { useState } from 'react';

interface DocumentListProps {
  documents: DocumentMetadata[];
}

export default function DocumentList({ documents }: DocumentListProps) {
  const downloadDocument = useDownloadDocument();
  const [downloadingId, setDownloadingId] = useState<bigint | null>(null);

  const handleDownload = async (doc: DocumentMetadata) => {
    setDownloadingId(doc.id);
    try {
      const response = await downloadDocument.mutateAsync(doc.id);
      
      // Get the blob bytes and create download
      const bytes = await response.blob.getBytes();
      const blob = new Blob([bytes], { type: response.contentType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = response.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Dokumen berjaya dimuat turun');
    } catch (error: any) {
      console.error('Download error:', error);
      if (error.message?.includes('Unauthorized')) {
        toast.error('Anda tidak mempunyai kebenaran untuk memuat turun dokumen ini');
      } else {
        toast.error('Gagal memuat turun dokumen');
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('ms-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>Tiada dokumen dimuat naik lagi</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((doc) => (
        <div
          key={doc.id.toString()}
          className="flex items-center justify-between p-4 border border-border rounded-lg bg-card hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground truncate">{doc.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(doc.uploadDate)}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDownload(doc)}
            disabled={downloadingId === doc.id}
            className="flex-shrink-0"
          >
            {downloadingId === doc.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Muat Turun
              </>
            )}
          </Button>
        </div>
      ))}
    </div>
  );
}
