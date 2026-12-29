'use client';

import {
  MagnifyingGlassIcon,
  PlusIcon,
  UserPlusIcon,
  CircleNotchIcon
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchPagination } from '@/hooks/useSearchPagination';
import { useReceptionistPatients } from '@/features/patients/hooks/useReceptionistPatients';
import { PatientStatsCards } from '@/features/patients/components/receptionist/PatientStatsCards';
import { PatientTable } from '@/features/patients/components/receptionist/PatientTable';
import { PatientPagination } from '@/features/patients/components/receptionist/PatientPagination';
import { PatientRegistrationModal } from '@/features/patients/components/receptionist/PatientRegistrationModal';
import { PatientEditModal } from '@/features/patients/components/receptionist/PatientEditModal';
import { PatientDetailDrawer } from '@/features/patients/components/receptionist/PatientDetailDrawer';
import { TempPasswordDisplayModal } from '@/features/patients/components/receptionist/TempPasswordDisplayModal';
import { RegisterPatientDto, CreateGuestPatientDto } from '@/features/users/api/users';
import { User } from '@/types';
import { toast } from 'sonner';

const LIMIT = 10;

export default function ReceptionistPatientsPage() {
  const t = useTranslations('receptionistPatients');
  const { search, debouncedSearch, setSearch, page, setPage } = useSearchPagination();

  // Modal states
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [regMode, setRegMode] = useState<'standard' | 'guest'>('standard');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<User | null>(null);
  const [tempPasswordData, setTempPasswordData] = useState<{ password?: string; fullName?: string; email?: string } | null>(null);

  const {
    patients,
    pagination,
    loadingList,
    stats,
    loadingStats,
    fetchPatients,
    fetchStats,
    registerPatient,
    createGuestPatient,
    updatePatient,
  } = useReceptionistPatients();

  // Load stats and patients on mount
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchPatients({
      search: debouncedSearch || undefined,
      page,
      limit: LIMIT,
    });
  }, [fetchPatients, debouncedSearch, page]);

  // Handlers
  const handleView = (patient: User) => {
    setSelectedPatient(patient);
    setIsDetailOpen(true);
  };

  const handleEdit = (patient: User) => {
    setSelectedPatient(patient);
    setIsEditOpen(true);
  };

  const handleRegisterStandard = async (data: RegisterPatientDto) => {
    try {
      const created = await registerPatient(data);
      if (created && created.tempPassword) {
        setTempPasswordData({
          password: created.tempPassword,
          fullName: created.fullName,
          email: created.email || data.email,
        });
      } else {
        toast.success(t('messages.registerSuccess'));
      }
      fetchPatients({ search: debouncedSearch, page, limit: LIMIT });
      fetchStats();
    } catch {
      toast.error(t('messages.registerError'));
    }
  };

  const handleRegisterGuest = async (data: CreateGuestPatientDto) => {
    try {
      await createGuestPatient(data);
      toast.success(t('messages.guestSuccess'));
      fetchPatients({ search: debouncedSearch, page, limit: LIMIT });
      fetchStats();
    } catch {
      toast.error(t('messages.guestError'));
    }
  };

  const handleUpdate = async (id: string, data: Partial<RegisterPatientDto>) => {
    try {
      await updatePatient(id, data);
      toast.success(t('messages.updateSuccess'));
      fetchPatients({ search: debouncedSearch, page, limit: LIMIT });
    } catch {
      toast.error(t('messages.updateError'));
    }
  };

  const handleBook = (patient: User) => {
    toast.info(t('messages.bookDev', { name: patient.fullName }));
  };

  return (
    <div className="space-y-6 p-8">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('description')}</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            disabled={loadingStats}
            onClick={() => {
              setRegMode('guest');
              setIsRegisterOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-card border border-border text-foreground text-sm font-bold rounded-xl hover:bg-surface transition-all shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <UserPlusIcon size={20} className="text-primary" />
            {t('actions.guest')}
          </button>

          <button
            disabled={loadingStats}
            onClick={() => {
              setRegMode('standard');
              setIsRegisterOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg disabled:opacity-50 cursor-pointer"
          >
            <PlusIcon size={20} />
            {t('actions.register')}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <PatientStatsCards stats={stats} loading={loadingStats} />

      {/* Main Table Layer */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden min-h-[500px] flex flex-col">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlassIcon
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={18}
            />
            <input
              type="text"
              placeholder={t('search.placeholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/25 focus:border-primary outline-none transition-all"
            />
            {loadingList && (
              <CircleNotchIcon
                className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-primary"
                size={16}
              />
            )}
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1">
          <PatientTable
            patients={patients}
            loading={loadingList}
            onView={handleView}
            onEdit={handleEdit}
          />
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-border bg-surface/50">
          <PatientPagination
            page={page}
            limit={LIMIT}
            totalItems={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Modals & Drawers */}
      <PatientRegistrationModal
        open={isRegisterOpen}
        initialTab={regMode}
        onClose={() => setIsRegisterOpen(false)}
        onSubmitStandard={handleRegisterStandard}
        onSubmitGuest={handleRegisterGuest}
      />

      <PatientEditModal
        open={isEditOpen}
        patient={selectedPatient}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedPatient(null);
        }}
        onSubmit={handleUpdate}
      />

      <PatientDetailDrawer
        open={isDetailOpen}
        patient={selectedPatient}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedPatient(null);
        }}
        onEdit={() => {
          setIsDetailOpen(false);
          setIsEditOpen(true);
        }}
        onBook={() => {
          if (selectedPatient) handleBook(selectedPatient);
        }}
      />

      <TempPasswordDisplayModal
        isOpen={!!tempPasswordData}
        onClose={() => setTempPasswordData(null)}
        tempPasswordData={tempPasswordData}
      />
    </div>
  );
}
