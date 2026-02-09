import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSaveFormSubmission } from '../../hooks/useQueries';

interface BorangKebenaranVideoFormProps {
  onClose: () => void;
}

export default function BorangKebenaranVideoForm({ onClose }: BorangKebenaranVideoFormProps) {
  const saveFormSubmission = useSaveFormSubmission();
  
  const [formData, setFormData] = useState({
    namaPeserta: '',
    noKP: '',
    namaSekolah: '',
    namaIbuBapa: '',
    noTelefonIbuBapa: '',
    hubungan: '',
    setujuGambar: false,
    setujuVideo: false,
    setujuMedia: false,
    setujuPromosiSekolah: false,
    tandatangan: '',
    tarikh: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const savedDraft = localStorage.getItem('borangKebenaranVideo_draft');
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    
    if (errors.permissions) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.permissions;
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
    if (!formData.setujuGambar && !formData.setujuVideo) {
      newErrors.permissions = 'Sila berikan sekurang-kurangnya satu kebenaran';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDraft = () => {
    localStorage.setItem('borangKebenaranVideo_draft', JSON.stringify(formData));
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
        formType: 'borangKebenaranVideo',
        formData,
      });
      
      toast.success('Borang Kebenaran Video berjaya dihantar!');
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
          <h1 className="text-2xl font-bold">Borang Kebenaran Mengambil Gambar/Video</h1>
          <p className="text-muted-foreground">Kebenaran untuk rakaman gambar dan video peserta</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Peserta</CardTitle>
            <CardDescription>Maklumat peserta yang akan dirakam</CardDescription>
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
            <CardTitle>Kebenaran Rakaman</CardTitle>
            <CardDescription>Sila tandakan kebenaran yang diberikan *</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.permissions && (
              <p className="text-sm text-destructive">{errors.permissions}</p>
            )}
            
            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuGambar"
                checked={formData.setujuGambar}
                onCheckedChange={(checked) => handleCheckboxChange('setujuGambar', checked as boolean)}
              />
              <Label htmlFor="setujuGambar" className="font-normal cursor-pointer">
                Saya memberi kebenaran untuk mengambil gambar anak/anak jagaan saya semasa acara merentas desa
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuVideo"
                checked={formData.setujuVideo}
                onCheckedChange={(checked) => handleCheckboxChange('setujuVideo', checked as boolean)}
              />
              <Label htmlFor="setujuVideo" className="font-normal cursor-pointer">
                Saya memberi kebenaran untuk merakam video anak/anak jagaan saya semasa acara merentas desa
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuMedia"
                checked={formData.setujuMedia}
                onCheckedChange={(checked) => handleCheckboxChange('setujuMedia', checked as boolean)}
              />
              <Label htmlFor="setujuMedia" className="font-normal cursor-pointer">
                Saya memberi kebenaran untuk menggunakan gambar/video tersebut di media sosial sekolah (Facebook, Instagram, dll)
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuPromosiSekolah"
                checked={formData.setujuPromosiSekolah}
                onCheckedChange={(checked) => handleCheckboxChange('setujuPromosiSekolah', checked as boolean)}
              />
              <Label htmlFor="setujuPromosiSekolah" className="font-normal cursor-pointer">
                Saya memberi kebenaran untuk menggunakan gambar/video tersebut untuk tujuan promosi dan dokumentasi sekolah
              </Label>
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
              <Label htmlFor="hubungan">Hubungan dengan Peserta</Label>
              <Input
                id="hubungan"
                name="hubungan"
                value={formData.hubungan}
                onChange={handleChange}
                placeholder="Contoh: Ibu / Bapa / Penjaga"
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
