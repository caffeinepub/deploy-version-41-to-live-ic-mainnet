import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, School, Shield } from 'lucide-react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { toast } from 'sonner';

interface ProfileSetupModalProps {
  selectedRole: 'admin' | 'teacher' | null;
}

export default function ProfileSetupModal({ selectedRole }: ProfileSetupModalProps) {
  const [schoolName, setSchoolName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const saveProfile = useSaveCallerUserProfile();
  const queryClient = useQueryClient();

  const isTeacher = selectedRole === 'teacher';
  const isAdmin = selectedRole === 'admin';

  const handleSave = async () => {
    // Validate school name for teachers
    if (isTeacher && !schoolName.trim()) {
      toast.error('Sila masukkan nama sekolah');
      return;
    }

    setIsSaving(true);

    try {
      const role = isAdmin 
        ? { __kind__: 'admin' as const, admin: null }
        : { __kind__: 'teacher' as const, teacher: null };

      const profileSchoolName = isTeacher ? schoolName.trim() : '';

      await saveProfile.mutateAsync({
        role,
        schoolName: profileSchoolName,
      });

      // Show success message
      toast.success('Profil berjaya disimpan!', {
        description: isTeacher 
          ? `Sekolah: ${profileSchoolName}` 
          : 'Anda kini boleh mengakses panel admin',
      });

      // Invalidate and refetch profile to trigger re-render
      await queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      await queryClient.refetchQueries({ queryKey: ['currentUserProfile'] });

    } catch (error: any) {
      console.error('Profile save error:', error);
      toast.error('Gagal menyimpan profil', {
        description: error.message || 'Sila cuba lagi',
      });
      setIsSaving(false);
    }
    // Note: Don't set isSaving to false here - let the component unmount naturally
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {isAdmin ? (
              <>
                <Shield className="h-6 w-6 text-primary" />
                Setup Profil Admin
              </>
            ) : (
              <>
                <School className="h-6 w-6 text-primary" />
                Setup Profil Guru
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {isAdmin 
              ? 'Lengkapkan setup profil admin anda untuk meneruskan'
              : 'Sila masukkan nama sekolah anda untuk meneruskan'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {isTeacher && (
            <div className="space-y-2">
              <Label htmlFor="schoolName">Nama Sekolah</Label>
              <Input
                id="schoolName"
                placeholder="Contoh: SMK Badin Tuaran"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                disabled={isSaving}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && schoolName.trim()) {
                    handleSave();
                  }
                }}
              />
            </div>
          )}

          {isAdmin && (
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Sebagai admin, anda akan mempunyai akses penuh kepada semua fungsi sistem termasuk:
              </p>
              <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                <li>Melihat semua pendaftaran peserta</li>
                <li>Menguruskan keputusan perlumbaan</li>
                <li>Mengakses dokumen dari semua sekolah</li>
              </ul>
            </div>
          )}

          <Button 
            onClick={handleSave} 
            className="w-full"
            disabled={isSaving || (isTeacher && !schoolName.trim())}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              'Simpan'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
