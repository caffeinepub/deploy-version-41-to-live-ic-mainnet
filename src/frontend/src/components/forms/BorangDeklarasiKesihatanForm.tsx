import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSaveFormSubmission } from '../../hooks/useQueries';

interface BorangDeklarasiKesihatanFormProps {
  onClose: () => void;
}

export default function BorangDeklarasiKesihatanForm({ onClose }: BorangDeklarasiKesihatanFormProps) {
  const saveFormSubmission = useSaveFormSubmission();
  
  const [formData, setFormData] = useState({
    namaPeserta: '',
    noKP: '',
    namaSekolah: '',
    sihatCergas: false,
    tidakSakitKronik: false,
    tidakAlergi: false,
    bolehBersenam: false,
    penyakitKronik: '',
    alergi: '',
    ubatanKhas: '',
    namaIbuBapa: '',
    noTelefonIbuBapa: '',
    tandatangan: '',
    tarikh: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const savedDraft = localStorage.getItem('borangDeklarasiKesihatan_draft');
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
    
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked,
    }));
    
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
    
    if (!formData.namaPeserta.trim()) {
      newErrors.namaPeserta = 'Nama peserta diperlukan';
    }
    if (!formData.namaSekolah.trim()) {
      newErrors.namaSekolah = 'Nama sekolah diperlukan';
    }
    if (!formData.namaIbuBapa.trim()) {
      newErrors.namaIbuBapa = 'Nama ibu bapa/penjaga diperlukan';
    }
    if (!formData.sihatCergas) {
      newErrors.declarations = 'Sila tandakan semua perakuan kesihatan';
    }
    if (!formData.tidakSakitKronik) {
      newErrors.declarations = 'Sila tandakan semua perakuan kesihatan';
    }
    if (!formData.tidakAlergi) {
      newErrors.declarations = 'Sila tandakan semua perakuan kesihatan';
    }
    if (!formData.bolehBersenam) {
      newErrors.declarations = 'Sila tandakan semua perakuan kesihatan';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDraft = () => {
    localStorage.setItem('borangDeklarasiKesihatan_draft', JSON.stringify(formData));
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
        formType: 'borangDeklarasiKesihatan',
        formData,
      });
      
      toast.success('Borang Deklarasi Kesihatan berjaya dihantar!');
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
          <h1 className="text-2xl font-bold">Borang Deklarasi Kesihatan Pendidikan Khas</h1>
          <p className="text-muted-foreground">Deklarasi kesihatan peserta untuk acara merentas desa</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Peserta</CardTitle>
            <CardDescription>Maklumat peribadi peserta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="namaPeserta">Nama Penuh Peserta *</Label>
              <Input
                id="namaPeserta"
                name="namaPeserta"
                value={formData.namaPeserta}
                onChange={handleChange}
                placeholder="Nama penuh peserta"
                className={errors.namaPeserta ? 'border-destructive' : ''}
              />
              {errors.namaPeserta && (
                <p className="text-sm text-destructive">{errors.namaPeserta}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="noKP">No. Kad Pengenalan</Label>
              <Input
                id="noKP"
                name="noKP"
                value={formData.noKP}
                onChange={handleChange}
                placeholder="Contoh: 123456-12-1234"
              />
            </div>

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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deklarasi Kesihatan</CardTitle>
            <CardDescription>Sila tandakan semua yang berkenaan *</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.declarations && (
              <p className="text-sm text-destructive">{errors.declarations}</p>
            )}
            
            <div className="flex items-start space-x-3">
              <Checkbox
                id="sihatCergas"
                checked={formData.sihatCergas}
                onCheckedChange={(checked) => handleCheckboxChange('sihatCergas', checked as boolean)}
              />
              <Label htmlFor="sihatCergas" className="font-normal cursor-pointer">
                Saya mengesahkan bahawa anak/anak jagaan saya berada dalam keadaan sihat dan cergas untuk mengambil bahagian dalam acara merentas desa
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="tidakSakitKronik"
                checked={formData.tidakSakitKronik}
                onCheckedChange={(checked) => handleCheckboxChange('tidakSakitKronik', checked as boolean)}
              />
              <Label htmlFor="tidakSakitKronik" className="font-normal cursor-pointer">
                Anak/anak jagaan saya tidak menghidap sebarang penyakit kronik yang boleh menghalang penyertaan dalam acara sukan
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="tidakAlergi"
                checked={formData.tidakAlergi}
                onCheckedChange={(checked) => handleCheckboxChange('tidakAlergi', checked as boolean)}
              />
              <Label htmlFor="tidakAlergi" className="font-normal cursor-pointer">
                Anak/anak jagaan saya tidak mempunyai sebarang alahan yang serius
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="bolehBersenam"
                checked={formData.bolehBersenam}
                onCheckedChange={(checked) => handleCheckboxChange('bolehBersenam', checked as boolean)}
              />
              <Label htmlFor="bolehBersenam" className="font-normal cursor-pointer">
                Anak/anak jagaan saya boleh menjalankan aktiviti fizikal yang berat
              </Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="penyakitKronik">Penyakit Kronik (jika ada)</Label>
              <Textarea
                id="penyakitKronik"
                name="penyakitKronik"
                value={formData.penyakitKronik}
                onChange={handleChange}
                placeholder="Nyatakan sebarang penyakit kronik"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="alergi">Alahan (jika ada)</Label>
              <Textarea
                id="alergi"
                name="alergi"
                value={formData.alergi}
                onChange={handleChange}
                placeholder="Nyatakan sebarang alahan"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ubatanKhas">Ubatan Khas (jika ada)</Label>
              <Textarea
                id="ubatanKhas"
                name="ubatanKhas"
                value={formData.ubatanKhas}
                onChange={handleChange}
                placeholder="Nyatakan sebarang ubatan khas yang perlu diambil"
                rows={2}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Ibu Bapa / Penjaga</CardTitle>
            <CardDescription>Untuk pengesahan dan tandatangan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="namaIbuBapa">Nama Ibu Bapa / Penjaga *</Label>
              <Input
                id="namaIbuBapa"
                name="namaIbuBapa"
                value={formData.namaIbuBapa}
                onChange={handleChange}
                placeholder="Nama penuh ibu bapa / penjaga"
                className={errors.namaIbuBapa ? 'border-destructive' : ''}
              />
              {errors.namaIbuBapa && (
                <p className="text-sm text-destructive">{errors.namaIbuBapa}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="noTelefonIbuBapa">No. Telefon</Label>
              <Input
                id="noTelefonIbuBapa"
                name="noTelefonIbuBapa"
                value={formData.noTelefonIbuBapa}
                onChange={handleChange}
                placeholder="Contoh: 012-3456789"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tandatangan">Tandatangan (Taip Nama)</Label>
              <Input
                id="tandatangan"
                name="tandatangan"
                value={formData.tandatangan}
                onChange={handleChange}
                placeholder="Taip nama anda sebagai tandatangan"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tarikh">Tarikh</Label>
              <Input
                id="tarikh"
                name="tarikh"
                type="date"
                value={formData.tarikh}
                onChange={handleChange}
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
