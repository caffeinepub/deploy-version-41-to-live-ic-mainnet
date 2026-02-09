import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSaveFormSubmission } from '../../hooks/useQueries';

interface BorangR01FormProps {
  onClose: () => void;
}

export default function BorangR01Form({ onClose }: BorangR01FormProps) {
  const saveFormSubmission = useSaveFormSubmission();
  
  const [formData, setFormData] = useState({
    namaSekolah: '',
    alamatSekolah: '',
    noTelefon: '',
    namaGuru: '',
    noKPGuru: '',
    jawatan: '',
    noTelefonGuru: '',
    email: '',
    bilPeserta: '',
    kategoriPeserta: '',
    catatan: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const savedDraft = localStorage.getItem('borangR01_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(draft);
        toast.info('Draf yang disimpan telah dimuatkan');
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.namaSekolah.trim()) {
      newErrors.namaSekolah = 'Nama sekolah diperlukan';
    }
    if (!formData.namaGuru.trim()) {
      newErrors.namaGuru = 'Nama guru diperlukan';
    }
    if (!formData.bilPeserta.trim()) {
      newErrors.bilPeserta = 'Bilangan peserta diperlukan';
    } else if (isNaN(Number(formData.bilPeserta)) || Number(formData.bilPeserta) <= 0) {
      newErrors.bilPeserta = 'Bilangan peserta mesti nombor positif';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDraft = () => {
    localStorage.setItem('borangR01_draft', JSON.stringify(formData));
    toast.success('Draf berjaya disimpan');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Sila betulkan ralat dalam borang');
      return;
    }

    try {
      await saveFormSubmission.mutateAsync({
        formType: 'borangR01',
        formData,
      });
      
      toast.success('Borang R01 berjaya dihantar!');
      onClose();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Gagal menghantar borang. Sila cuba lagi.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Borang Penyelaras R01 - Pendidikan Khas</h1>
          <p className="text-muted-foreground">Isi maklumat penyelaras dan sekolah</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Sekolah</CardTitle>
            <CardDescription>Maklumat sekolah yang menghantar peserta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="namaSekolah">Nama Sekolah *</Label>
              <Input
                id="namaSekolah"
                name="namaSekolah"
                value={formData.namaSekolah}
                onChange={handleChange}
                placeholder="Contoh: SMK Badin Tuaran"
                className={errors.namaSekolah ? 'border-destructive' : ''}
              />
              {errors.namaSekolah && (
                <p className="text-sm text-destructive">{errors.namaSekolah}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="alamatSekolah">Alamat Sekolah</Label>
              <Textarea
                id="alamatSekolah"
                name="alamatSekolah"
                value={formData.alamatSekolah}
                onChange={handleChange}
                placeholder="Masukkan alamat lengkap sekolah"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="noTelefon">No. Telefon Sekolah</Label>
              <Input
                id="noTelefon"
                name="noTelefon"
                value={formData.noTelefon}
                onChange={handleChange}
                placeholder="Contoh: 088-123456"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Guru Penyelaras</CardTitle>
            <CardDescription>Maklumat guru yang bertanggungjawab</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="namaGuru">Nama Guru Penyelaras *</Label>
              <Input
                id="namaGuru"
                name="namaGuru"
                value={formData.namaGuru}
                onChange={handleChange}
                placeholder="Nama penuh guru"
                className={errors.namaGuru ? 'border-destructive' : ''}
              />
              {errors.namaGuru && (
                <p className="text-sm text-destructive">{errors.namaGuru}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="noKPGuru">No. Kad Pengenalan</Label>
              <Input
                id="noKPGuru"
                name="noKPGuru"
                value={formData.noKPGuru}
                onChange={handleChange}
                placeholder="Contoh: 123456-12-1234"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jawatan">Jawatan</Label>
              <Input
                id="jawatan"
                name="jawatan"
                value={formData.jawatan}
                onChange={handleChange}
                placeholder="Contoh: Guru Pendidikan Khas"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="noTelefonGuru">No. Telefon Bimbit</Label>
              <Input
                id="noTelefonGuru"
                name="noTelefonGuru"
                value={formData.noTelefonGuru}
                onChange={handleChange}
                placeholder="Contoh: 012-3456789"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Alamat E-mel</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Contoh: guru@sekolah.edu.my"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Peserta</CardTitle>
            <CardDescription>Maklumat peserta yang akan mengambil bahagian</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bilPeserta">Bilangan Peserta *</Label>
              <Input
                id="bilPeserta"
                name="bilPeserta"
                type="number"
                value={formData.bilPeserta}
                onChange={handleChange}
                placeholder="Contoh: 10"
                className={errors.bilPeserta ? 'border-destructive' : ''}
              />
              {errors.bilPeserta && (
                <p className="text-sm text-destructive">{errors.bilPeserta}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="kategoriPeserta">Kategori Peserta</Label>
              <Input
                id="kategoriPeserta"
                name="kategoriPeserta"
                value={formData.kategoriPeserta}
                onChange={handleChange}
                placeholder="Contoh: LD, BL, BD"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="catatan">Catatan Tambahan</Label>
              <Textarea
                id="catatan"
                name="catatan"
                value={formData.catatan}
                onChange={handleChange}
                placeholder="Sebarang catatan atau maklumat tambahan"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleSaveDraft} 
            className="flex-1"
            disabled={saveFormSubmission.isPending}
          >
            <Save className="mr-2 h-4 w-4" />
            Simpan Draf
          </Button>
          <Button 
            type="submit" 
            className="flex-1"
            disabled={saveFormSubmission.isPending}
          >
            {saveFormSubmission.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Menghantar...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Hantar Borang
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
