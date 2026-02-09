import { X, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Registration, AthleteCategory } from '../backend';

interface PrintableAthleteListProps {
  category: AthleteCategory;
  categoryLabel: string;
  athletes: Registration[];
  schoolName?: string;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<AthleteCategory, string> = {
  [AthleteCategory.bpJuniorLelaki]: 'BP Junior Lelaki',
  [AthleteCategory.bpJuniorPerempuan]: 'BP Junior Perempuan',
  [AthleteCategory.bpSeniorLelaki]: 'BP Senior Lelaki',
  [AthleteCategory.bpSeniorPerempuan]: 'BP Senior Perempuan',
  [AthleteCategory.blJuniorLelaki]: 'BL Junior Lelaki',
  [AthleteCategory.blJuniorPerempuan]: 'BL Junior Perempuan',
  [AthleteCategory.blSeniorLelaki]: 'BL Senior Lelaki',
  [AthleteCategory.blSeniorPerempuan]: 'BL Senior Perempuan',
  [AthleteCategory.bdJuniorLelaki]: 'BD Junior Lelaki',
  [AthleteCategory.bdJuniorPerempuan]: 'BD Junior Perempuan',
  [AthleteCategory.bdSeniorLelaki]: 'BD Senior Lelaki',
  [AthleteCategory.bdSeniorPerempuan]: 'BD Senior Perempuan',
};

export default function PrintableAthleteList({
  category,
  categoryLabel,
  athletes,
  schoolName,
  onClose,
}: PrintableAthleteListProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-auto">
      {/* Non-printable controls */}
      <div className="print:hidden sticky top-0 bg-background border-b border-border p-4 flex items-center justify-between shadow-sm z-10">
        <div>
          <h2 className="text-xl font-bold text-foreground">Senarai Atlet - {categoryLabel}</h2>
          {schoolName && (
            <p className="text-sm text-muted-foreground">{schoolName}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Button onClick={handlePrint} variant="default">
            <Printer className="mr-2 h-4 w-4" />
            Cetak
          </Button>
          <Button onClick={onClose} variant="outline">
            <X className="mr-2 h-4 w-4" />
            Tutup
          </Button>
        </div>
      </div>

      {/* Printable content */}
      <div className="max-w-5xl mx-auto p-8 print:p-12">
        {/* Header for print */}
        <div className="text-center mb-8 print:mb-12">
          <h1 className="text-2xl font-bold text-foreground mb-2 print:text-3xl">
            SENARAI ATLET BERDAFTAR
          </h1>
          <h2 className="text-xl font-semibold text-foreground mb-1 print:text-2xl">
            Kejohanan Merentas Desa MSSD Tuaran (Pendidikan Khas)
          </h2>
          <p className="text-lg text-muted-foreground print:text-xl">
            Kali Ke-5 Tahun 2026
          </p>
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-lg font-semibold text-foreground print:text-xl">
              Kategori: {categoryLabel}
            </p>
            {schoolName && (
              <p className="text-base text-foreground mt-1 print:text-lg">
                Sekolah: {schoolName}
              </p>
            )}
          </div>
        </div>

        {/* Athletes table */}
        {athletes.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg">Tiada atlet berdaftar untuk kategori ini</p>
          </div>
        ) : (
          <div className="border border-border rounded-lg overflow-hidden print:border-2">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-bold text-foreground print:text-base w-16">Bil.</TableHead>
                  <TableHead className="font-bold text-foreground print:text-base">Nama Atlet</TableHead>
                  <TableHead className="font-bold text-foreground print:text-base">No. Kad Pengenalan</TableHead>
                  <TableHead className="font-bold text-foreground print:text-base w-24">No. BIB</TableHead>
                  {!schoolName && (
                    <TableHead className="font-bold text-foreground print:text-base">Sekolah</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {athletes.map((athlete, index) => (
                  <TableRow key={`${athlete.idNumber}-${index}`} className="print:border-b">
                    <TableCell className="font-medium print:text-base print:py-3">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-medium print:text-base print:py-3">
                      {athlete.name}
                    </TableCell>
                    <TableCell className="print:text-base print:py-3">
                      {athlete.idNumber}
                    </TableCell>
                    <TableCell className="font-semibold print:text-base print:py-3">
                      {athlete.bibNumber}
                    </TableCell>
                    {!schoolName && (
                      <TableCell className="print:text-base print:py-3">
                        {athlete.school}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Summary */}
        <div className="mt-8 print:mt-12 text-center">
          <p className="text-base font-semibold text-foreground print:text-lg">
            Jumlah Atlet Berdaftar: {athletes.length}
          </p>
        </div>

        {/* Footer for print */}
        <div className="mt-12 print:mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground print:text-base">
          <p>Dicetak pada: {new Date().toLocaleDateString('ms-MY', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</p>
          <p className="mt-2">SMK BADIN TUARAN</p>
        </div>
      </div>
    </div>
  );
}
