import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSaveFormSubmission } from '../../hooks/useQueries';

interface BorangKebenaranKenderaanGuruFormProps {
  onClose: () => void;
}

export default function BorangKebenaranKenderaanGuruForm({ onClose }: BorangKebenaranKenderaanGuruFormProps) {
  const saveFormSubmission = useSaveFormSubmission();
  
  const [formData, setFormData] = useState({
    namaGuru: '',
    noKP: '',
    jawatan: '',
    namaSekolah: '',
    noTelefon: '',
    jenisKenderaan: '',
    noPlat: '',
    warna: '',
    modelTahun: '',
    noLesen: '',
    tarikhLuputLesen: '',
    noInsurans: '',
    syarikatInsurans: '',
    tarikhLuputInsurans: '',
    setujuGunakan: false,
    setujuTanggungjawab: false,
    setujuInsurans: false,
    setujuKeselamatan: false,
    tandatangan: '',
    tarikh: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const savedDraft = localStorage.getItem('borangKebenaranKenderaanGuru_draft');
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
    
    if (errors.declarations) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.declarations;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.namaGuru.trim()) {
      newErrors.namaGuru = 'Nama guru diperlukan';
    }
    if (!formData.namaSekolah.trim()) {
      newErrors.namaSekolah = 'Nama sekolah diperlukan';
    }
    if (!formData.jenisKenderaan.trim()) {
      newErrors.jenisKenderaan = 'Jenis kenderaan diperlukan';
    }
    if (!formData.noPlat.trim()) {
      newErrors.noPlat = 'No. plat diperlukan';
    }
    if (!formData.setujuGunakan || !formData.setujuTanggungjawab || !formData.setujuInsurans || !formData.setujuKeselamatan) {
      newErrors.declarations = 'Sila tandakan semua perakuan';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDraft = () => {
    localStorage.setItem('borangKebenaranKenderaanGuru_draft', JSON.stringify(formData));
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
        formType: 'borangKebenaranKenderaanGuru',
        formData,
      });
      
      toast.success('Borang Kebenaran Kenderaan Guru berjaya dihantar!');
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
          <h1 className="text-2xl font-bold">Borang Kebenaran Penggunaan Kenderaan Sendiri oleh Guru</h1>
          <p className="text-muted-foreground">Kebenaran menggunakan kenderaan sendiri untuk membawa peserta</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Guru</CardTitle>
            <CardDescription>Maklumat peribadi guru</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="namaGuru">Nama Penuh Guru *</Label>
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
              <Label htmlFor="noTelefon">No. Telefon</Label>
              <Input
                id="noTelefon"
                name="noTelefon"
                value={formData.noTelefon}
                onChange={handleChange}
                placeholder="Contoh: 012-3456789"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Kenderaan</CardTitle>
            <CardDescription>Butiran kenderaan yang akan digunakan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jenisKenderaan">Jenis Kenderaan *</Label>
                <Input
                  id="jenisKenderaan"
                  name="jenisKenderaan"
                  value={formData.jenisKenderaan}
                  onChange={handleChange}
                  placeholder="Contoh: Kereta / Van / MPV"
                  className={errors.jenisKenderaan ? 'border-destructive' : ''}
                />
                {errors.jenisKenderaan && (
                  <p className="text-sm text-destructive">{errors.jenisKenderaan}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="noPlat">No. Pendaftaran (Plat) *</Label>
                <Input
                  id="noPlat"
                  name="noPlat"
                  value={formData.noPlat}
                  onChange={handleChange}
                  placeholder="Contoh: SAA 1234"
                  className={errors.noPlat ? 'border-destructive' : ''}
                />
                {errors.noPlat && (
                  <p className="text-sm text-destructive">{errors.noPlat}</p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="warna">Warna Kenderaan</Label>
                <Input
                  id="warna"
                  name="warna"
                  value={formData.warna}
                  onChange={handleChange}
                  placeholder="Contoh: Hitam"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelTahun">Model / Tahun</Label>
                <Input
                  id="modelTahun"
                  name="modelTahun"
                  value={formData.modelTahun}
                  onChange={handleChange}
                  placeholder="Contoh: Proton X70 / 2020"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Lesen Memandu</CardTitle>
            <CardDescription>Butiran lesen memandu yang sah</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="noLesen">No. Lesen Memandu</Label>
              <Input
                id="noLesen"
                name="noLesen"
                value={formData.noLesen}
                onChange={handleChange}
                placeholder="No. lesen memandu"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tarikhLuputLesen">Tarikh Luput Lesen</Label>
              <Input
                id="tarikhLuputLesen"
                name="tarikhLuputLesen"
                type="date"
                value={formData.tarikhLuputLesen}
                onChange={handleChange}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Maklumat Insurans</CardTitle>
            <CardDescription>Butiran insurans kenderaan yang sah</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="noInsurans">No. Polisi Insurans</Label>
              <Input
                id="noInsurans"
                name="noInsurans"
                value={formData.noInsurans}
                onChange={handleChange}
                placeholder="No. polisi insurans"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="syarikatInsurans">Syarikat Insurans</Label>
              <Input
                id="syarikatInsurans"
                name="syarikatInsurans"
                value={formData.syarikatInsurans}
                onChange={handleChange}
                placeholder="Nama syarikat insurans"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tarikhLuputInsurans">Tarikh Luput Insurans</Label>
              <Input
                id="tarikhLuputInsurans"
                name="tarikhLuputInsurans"
                type="date"
                value={formData.tarikhLuputInsurans}
                onChange={handleChange}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Perakuan dan Kebenaran</CardTitle>
            <CardDescription>Sila tandakan semua perakuan *</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errors.declarations && (
              <p className="text-sm text-destructive">{errors.declarations}</p>
            )}
            
            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuGunakan"
                checked={formData.setujuGunakan}
                onCheckedChange={(checked) => handleCheckboxChange('setujuGunakan', checked as boolean)}
              />
              <Label htmlFor="setujuGunakan" className="font-normal cursor-pointer">
                Saya dengan ini memberi kebenaran untuk menggunakan kenderaan sendiri bagi membawa peserta ke acara merentas desa
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuTanggungjawab"
                checked={formData.setujuTanggungjawab}
                onCheckedChange={(checked) => handleCheckboxChange('setujuTanggungjawab', checked as boolean)}
              />
              <Label htmlFor="setujuTanggungjawab" className="font-normal cursor-pointer">
                Saya bertanggungjawab sepenuhnya terhadap keselamatan peserta yang dibawa dalam kenderaan saya
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuInsurans"
                checked={formData.setujuInsurans}
                onCheckedChange={(checked) => handleCheckboxChange('setujuInsurans', checked as boolean)}
              />
              <Label htmlFor="setujuInsurans" className="font-normal cursor-pointer">
                Saya mengesahkan bahawa kenderaan saya mempunyai insurans yang sah dan mencukupi
              </Label>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="setujuKeselamatan"
                checked={formData.setujuKeselamatan}
                onCheckedChange={(checked) => handleCheckboxChange('setujuKeselamatan', checked as boolean)}
              />
              <Label htmlFor="setujuKeselamatan" className="font-normal cursor-pointer">
                Saya mengesahkan bahawa kenderaan saya dalam keadaan baik dan selamat untuk digunakan
              </Label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tandatangan</CardTitle>
            <CardDescription>Pengesahan guru</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
