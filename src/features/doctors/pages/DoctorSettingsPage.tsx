'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SegmentedControl } from '@/components/core/SegmentedControl';
import { Panel } from '@/components/core/Panel';
import { FileButton } from '@/components/core/FileButton';
import { Badge } from '@/components/core/Badge';
import { Avatar } from '@/components/core/Avatar';
import { Icon } from '@/components/core/Icon';
import { useAuthStore } from '@/lib/store/authStore';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { toast } from 'sonner';
import { CameraIcon } from '@phosphor-icons/react';
import { PersonalInfoTab } from '@/features/doctors/components/settings/PersonalInfoTab';
import { SecurityTab } from '@/features/doctors/components/settings/SecurityTab';
import { StaffPage } from '@/components/clinic/StaffPage';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

export default function DoctorSettingsPage() {
  const tTerm = useTranslations('ui.terms');
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const tIcon = useTranslations('ui.iconButtons');
  const t = useTranslations('doctorSettings');
  const tSec = useTranslations('doctorSettings.security');

  const { user } = useAuthStore();
  const { updateProfile, uploadAvatar, changePassword, isLoading } = useProfile();

  // Personal Info
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<'info' | 'security'>('info');

  const handleAvatarChange = ([file]: File[]) => {
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSavePersonal = async () => {
    setSavingProfile(true);
    try {
      if (avatarFile) {
        await uploadAvatar(avatarFile);
        setAvatarFile(null);
      }
      await updateProfile({ fullName, phone: phone || undefined });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error(tSec('passwordMismatch'));
      return;
    }
    if (newPassword.length < 8) {
      toast.error(tSec('passwordLength'));
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } finally {
      setSavingPassword(false);
    }
  };

  const specialties = user?.doctorProfile?.specialties ?? [];
  const displayAvatar = avatarPreview ?? user?.avatar ?? null;

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <Panel>
        <div className="flex items-center gap-5">
          <div className="grid justify-items-center gap-2">
            {displayAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displayAvatar}
                alt={tTerm('photo')}
                className="size-20 rounded-full object-cover"
              />
            ) : (
              <Avatar name={user?.fullName ?? ''} size="2xl" />
            )}
            <FileButton accept="image/*" variant="ghost" size="sm" onFiles={handleAvatarChange}>
              <Icon icon={CameraIcon} size={16} />
              {tIcon('changePhoto')}
            </FileButton>
          </div>
          <div className="min-w-0">
            <h2 className="text-[18px] font-semibold">{doctorName(user?.fullName)}</h2>
            <p className="text-sm wrap-anywhere text-muted-foreground">{user?.email}</p>
            {specialties.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {specialties.map((name) => (
                  <Badge key={name}>{specialtyName(name)}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </Panel>

      <SegmentedControl
        label={t('title')}
        value={activeTab}
        onValueChange={setActiveTab}
        options={[
          { value: 'info', label: t('tabs.personalInfo') },
          { value: 'security', label: t('tabs.security') },
        ]}
      />

      {activeTab === 'info' && (
        <PersonalInfoTab
          fullName={fullName}
          setFullName={setFullName}
          phone={phone}
          setPhone={setPhone}
          email={user?.email ?? ''}
          onSave={handleSavePersonal}
          savingProfile={savingProfile}
          isLoading={isLoading}
        />
      )}

      {activeTab === 'security' && (
        <SecurityTab
          currentPassword={currentPassword}
          setCurrentPassword={setCurrentPassword}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          onSave={handleChangePassword}
          savingPassword={savingPassword}
        />
      )}
    </StaffPage>
  );
}
