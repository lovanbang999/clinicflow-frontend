'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PlusIcon, TelevisionIcon } from '@phosphor-icons/react';
import { askedPage } from '@/components/clinic/askedPage';
import { CountTabs } from '@/components/core/CountTabs';
import { ScreensDialog } from '@/features/display/components/ScreensDialog';
import { StaffPage } from '@/components/clinic/StaffPage';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { ConnectionsOverview } from '@/features/connections/components/ConnectionsOverview';
import { adminRoomsApi } from '@/features/rooms/api/admin-rooms';
import { RoomList } from '@/features/rooms/components/RoomList';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useBoard } from '@/hooks/useBoard';
import { settingsApi, type AdminSettings } from '../api/settings';
import { FlowSettings } from '../components/FlowSettings';
import { ProfileForm } from '../components/ProfileForm';

const TABS = ['flow', 'profile', 'rooms', 'connections'] as const;
type Tab = (typeof TABS)[number];

/** How a visit goes, who the clinic is and which rooms it has. */
function ClinicSettingsPage({ asked }: { asked: string | null }) {
  const t = useTranslations('clinic');
  const { run, isBusy } = useAction();
  const [tab, setTab] = useState<Tab>(TABS.find((one) => one === asked) ?? 'flow');
  const [isAdding, setIsAdding] = useState(false);
  const [showsScreens, setShowsScreens] = useState(false);
  // Not a board: a reload while somebody types would throw the form away
  const settings = useApiData<AdminSettings | null>(() => settingsApi.getAllSettings(), null, []);
  const rooms = useBoard(async () => (await adminRoomsApi.getRooms({ limit: 100 })).rooms);

  return (
    <StaffPage
      title={t('title')}
      subtitle={t('subtitle')}
      actions={
        tab === 'rooms' && (
          <>
            <Button variant="secondary" onClick={() => setShowsScreens(true)}>
              <Icon icon={TelevisionIcon} size={18} />
              {t('rooms.screens')}
            </Button>
            <Button onClick={() => setIsAdding(true)}>
              <Icon icon={PlusIcon} size={18} />
              {t('rooms.add')}
            </Button>
          </>
        )
      }
    >
      <CountTabs
        label={t('views')}
        tabs={TABS.map((value) => ({
          value,
          label: t(`tabs.${value}`),
          count: value === 'rooms' ? rooms.data?.length : undefined,
        }))}
        value={tab}
        onValueChange={setTab}
      >
        {tab === 'connections' ? (
          <ConnectionsOverview />
        ) : tab === 'rooms' ? (
          <RoomList rooms={rooms} isAdding={isAdding} onAdded={() => setIsAdding(false)} />
        ) : (
          <DataState {...settings} onRetry={settings.refetch}>
            {({ flow, clinic }) =>
              tab === 'flow' ? (
                <FlowSettings
                  flow={flow}
                  isBusy={isBusy}
                  onChange={(change) =>
                    run(() => settingsApi.updateFlow(change), {
                      done: t('saved'),
                      then: () => void settings.refetch(),
                    })
                  }
                />
              ) : (
                <ProfileForm
                  key={JSON.stringify(clinic)}
                  profile={clinic}
                  onDone={() => void settings.refetch()}
                />
              )
            }
          </DataState>
        )}
      </CountTabs>
      {showsScreens && <ScreensDialog onClose={() => setShowsScreens(false)} />}
    </StaffPage>
  );
}

export default askedPage('tab', ClinicSettingsPage);
