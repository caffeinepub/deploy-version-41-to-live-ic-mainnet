import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Send, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSaveM01Form, useGetMySchoolDocuments, useGetCallerUserProfile } from '../../hooks/useQueries';
import { Participant, Representative, UpdatedM01FormData } from '../../backend';

interface BorangM01FormProps {
  onClose: () => void;
}

export default function BorangM01Form({ onClose }: BorangM01FormProps) {
  const { data: documents = [] } = useGetMySchoolDocuments();
  const { data: userProfile } = useGetCallerUserProfile();
  const saveM01Form = useSaveM01Form();

  const [participants, setParticipants] = useState<Participant[]>([
    {
      name: '',
      idNumber: '',
      gender: '',
      disabilityType: '',
      activity: '',
    },
  ]);

  const [representative, setRepresentative] = useState<Representative>({
    name: '',
    idNumber: '',
    participantRelationship: '',
    contactNumber: '',
  });

  const [formDate, setFormDate] = useState('');
  const [schoolName, setSchoolName] = useState('');

  useEffect(() => {
    if (userProfile?.schoolName) {
      setSchoolName(userProfile.schoolName);
    }
  }, [userProfile]);

  useEffect(() => {
    const savedDraft = localStorage.getItem('borangM01_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        if (draft.participants) setParticipants(draft.participants);
        if (draft.representative) setRepresentative(draft.representative);
        if (draft.formDate) setFormDate(draft.formDate);
        if (draft.schoolName) setSchoolName(draft.schoolName);
      } catch (error) {
        console.error('Error loading draft:', error);
      }
    }
  }, []);

  const handleAddParticipant = () => {
    setParticipants([
      ...participants,
      {
        name: '',
        idNumber: '',
        gender: '',
        disabilityType: '',
        activity: '',
      },
    ]);
  };

  const handleRemoveParticipant = (index: number) => {
    if (participants.length > 1) {
      setParticipants(participants.filter((_, i) => i !== index));
    } else {
      toast.error('Sekurang-kurangnya satu peserta diperlukan');
    }
  };

  const handleParticipantChange = (index: number, field: keyof Participant, value: string) => {
    const updated = [...participants];
    updated[index] = { ...updated[index], [field]: value };
    setParticipants(updated);
  };

  const handleRepresentativeChange = (field: keyof Representative, value: string) => {
    setRepresentative({ ...representative, [field]: value });
  };

  const handleSaveDraft = () => {
    const draft = {
      participants,
      representative,
      formDate,
      schoolName,
    };
    localStorage.setItem('borangM01_draft', JSON.stringify(draft));
    toast.success('Draf berjaya disimpan');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (participants.length === 0) {
      toast.error('Sekurang-kurangnya satu peserta diperlukan');
      return;
    }

    for (const participant of participants) {
      if (!participant.name || !participant.idNumber || !participant.gender || !participant.disabilityType || !participant.activity) {
        toast.error('Sila isi semua medan peserta yang diperlukan');
        return;
      }
    }

    if (!representative.name || !representative.idNumber || !representative.participantRelationship || !representative.contactNumber) {
      toast.error('Sila isi semua medan wakil yang diperlukan');
      return;
    }

    if (!formDate || !schoolName) {
      toast.error('Sila isi tarikh borang dan nama sekolah');
      return;
    }

    const schoolId = documents[0]?.schoolId;
    if (!schoolId) {
      toast.error('Sekolah tidak dijumpai. Sila hubungi pentadbir.');
      return;
    }

    try {
      const formData: UpdatedM01FormData = {
        participants,
        representative,
        formDate,
        schoolName,
      };

      await saveM01Form.mutateAsync({ schoolId, formData });
      localStorage.removeItem('borangM01_draft');
      toast.success('Borang M01 berjaya dihantar!');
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
          <h1 className="text-2xl font-bold">Borang Pendaftaran M01 - Pendidikan Khas</h1>
          <p className="text-muted-foreground">Isi maklumat peserta dan wakil</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* School and Date Information */}
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Sekolah dan Tarikh</CardTitle>
            <CardDescription>Maklumat asas borang</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="schoolName">Nama Sekolah *</Label>
              <Input
                id="schoolName"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Nama sekolah"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="formDate">Tarikh Borang *</Label>
              <Input
                id="formDate"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Participants Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Maklumat Peserta</CardTitle>
                <CardDescription>Senarai peserta yang mendaftar</CardDescription>
              </div>
              <Button type="button" onClick={handleAddParticipant} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Tambah Peserta
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {participants.map((participant, index) => (
              <Card key={index} className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Peserta {index + 1}</CardTitle>
                    {participants.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRemoveParticipant(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor={`participant-name-${index}`}>Nama Penuh *</Label>
                    <Input
                      id={`participant-name-${index}`}
                      value={participant.name}
                      onChange={(e) => handleParticipantChange(index, 'name', e.target.value)}
                      placeholder="Nama penuh peserta"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`participant-id-${index}`}>No. Kad Pengenalan *</Label>
                    <Input
                      id={`participant-id-${index}`}
                      value={participant.idNumber}
                      onChange={(e) => handleParticipantChange(index, 'idNumber', e.target.value)}
                      placeholder="Contoh: 123456-12-1234"
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`participant-gender-${index}`}>Jantina *</Label>
                      <Select
                        value={participant.gender}
                        onValueChange={(value) => handleParticipantChange(index, 'gender', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih jantina" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Lelaki">Lelaki</SelectItem>
                          <SelectItem value="Perempuan">Perempuan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`participant-disability-${index}`}>Jenis Kecacatan *</Label>
                      <Select
                        value={participant.disabilityType}
                        onValueChange={(value) => handleParticipantChange(index, 'disabilityType', value)}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih jenis kecacatan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="LD">Masalah Pembelajaran (LD)</SelectItem>
                          <SelectItem value="BL1">Bermasalah Penglihatan (BL1)</SelectItem>
                          <SelectItem value="BL2/3">Bermasalah Penglihatan (BL2/3)</SelectItem>
                          <SelectItem value="BD">Bermasalah Pendengaran (BD)</SelectItem>
                          <SelectItem value="Lain-lain">Lain-lain</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`participant-activity-${index}`}>Aktiviti/Acara *</Label>
                    <Input
                      id={`participant-activity-${index}`}
                      value={participant.activity}
                      onChange={(e) => handleParticipantChange(index, 'activity', e.target.value)}
                      placeholder="Contoh: Larian 100m, Lompat Jauh"
                      required
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>

        {/* Representative Section */}
        <Card>
          <CardHeader>
            <CardTitle>Maklumat Wakil/Guru Pengiring</CardTitle>
            <CardDescription>Maklumat wakil yang mengiringi peserta</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rep-name">Nama Wakil *</Label>
              <Input
                id="rep-name"
                value={representative.name}
                onChange={(e) => handleRepresentativeChange('name', e.target.value)}
                placeholder="Nama penuh wakil"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rep-id">No. Kad Pengenalan *</Label>
              <Input
                id="rep-id"
                value={representative.idNumber}
                onChange={(e) => handleRepresentativeChange('idNumber', e.target.value)}
                placeholder="Contoh: 123456-12-1234"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rep-relationship">Hubungan dengan Peserta *</Label>
              <Input
                id="rep-relationship"
                value={representative.participantRelationship}
                onChange={(e) => handleRepresentativeChange('participantRelationship', e.target.value)}
                placeholder="Contoh: Guru, Ibu Bapa, Penjaga"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rep-contact">No. Telefon *</Label>
              <Input
                id="rep-contact"
                value={representative.contactNumber}
                onChange={(e) => handleRepresentativeChange('contactNumber', e.target.value)}
                placeholder="Contoh: 012-3456789"
                required
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={handleSaveDraft} className="flex-1">
            <Save className="mr-2 h-4 w-4" />
            Simpan Draf
          </Button>
          <Button type="submit" className="flex-1" disabled={saveM01Form.isPending}>
            <Send className="mr-2 h-4 w-4" />
            {saveM01Form.isPending ? 'Menghantar...' : 'Hantar Borang'}
          </Button>
        </div>
      </form>
    </div>
  );
}
