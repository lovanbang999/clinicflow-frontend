"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { DoctorPatientSummary } from '@/types';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon, CircleNotchIcon, MagnifyingGlassIcon, PhoneIcon, UserIcon, UsersIcon } from '@phosphor-icons/react';
import { useDoctorPatients } from '@/features/doctors/hooks/useDoctorPatients';
import { DoctorPatientDrawer } from '@/features/medical-records/components/DoctorPatientDrawer';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useFormat } from '@/hooks/useFormat';

export default function DoctorPatientsPage() {
  const tTerm = useTranslations('ui.terms');
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('doctorPatients');
  const tCommon = useTranslations('common');

  const { patients, loading, total, searchQuery, handleSearch, page, totalPages, setPage } = useDoctorPatients();
  const [selectedPatient, setSelectedPatient] = useState<DoctorPatientSummary | null>(null);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    return formats.date(dateString);
  };

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
              <UsersIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground uppercase">
                {t('title')}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="bg-soft text-primary border-none font-bold">
                  {total} {t('listTitle')}
                </Badge>
                <span className="text-xs font-medium text-muted-foreground">{t('description')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative w-full md:w-96 group">
          <div className="absolute inset-0 bg-soft rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors pointer-events-none" />
          <Input
            placeholder={t('searchPlaceholder')}
            className="pl-11 h-12 bg-card border-border rounded-2xl shadow-sm focus-visible:ring-primary/25 focus-visible:border-primary transition-all font-medium"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading && patients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <CircleNotchIcon className="h-12 w-12 animate-spin text-primary" />
            <p className="text-xs font-medium text-muted-foreground animate-pulse">{tTerm('loading')}</p>
          </div>
        ) : patients.length === 0 ? (
          <Card className="border-none shadow-none bg-surface/50 rounded-2xl py-24 border-2 border-dashed border-border">
            <div className="flex flex-col items-center justify-center text-center px-6">
              <div className="w-20 h-20 rounded-3xl bg-card shadow-xl flex items-center justify-center mb-6">
                <UserIcon className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground uppercase tracking-tight">{t('empty')}</h3>
              <p className="mt-2 text-muted-foreground font-medium max-w-xs">{t('emptyDesc')}</p>
            </div>
          </Card>
        ) : (
          <div className="bg-card rounded-2xl border border-border shadow-float overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow className="border-b border-border bg-surface/50 hover:bg-surface/50">
                    <TableHead className="px-8 py-5 text-xs font-medium text-muted-foreground">{t('table.patient')}</TableHead>
                    <TableHead className="px-8 py-5 text-xs font-medium text-muted-foreground">{t('table.contact')}</TableHead>
                    <TableHead className="px-8 py-5 text-xs font-medium text-muted-foreground text-center">{t('table.visits')}</TableHead>
                    <TableHead className="px-8 py-5 text-xs font-medium text-muted-foreground">{t('table.lastVisit')}</TableHead>
                    <TableHead className="px-8 py-5 text-xs font-medium text-muted-foreground text-right">{t('table.action')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-border font-bold border-none">
                  {patients.map((patient) => (
                    <TableRow
                      key={patient.id}
                      className="group border-b border-border hover:bg-surface/50 transition-all duration-300 cursor-pointer"
                      onClick={() => setSelectedPatient(patient)}
                    >
                      <TableCell className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shadow-lg transition-transform duration-500">
                            {patient.fullName.substring(0, 1)}
                          </div>
                          <div>
                            <div className="text-[15px] font-bold text-foreground group-hover:text-primary transition-colors">{patient.fullName}</div>
                            <div className="text-xs text-primary font-medium mt-0.5">{patient.patientCode}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-8 py-5">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-muted-ink text-xs">
                            <PhoneIcon className="h-3.5 w-3.5 text-muted-foreground" />
                            {patient.phone || '--'}
                          </div>
                          <Badge variant="outline" className="bg-surface text-xs h-5 border-none font-medium px-2">
                            {patient.gender === 'MALE' ? t('table.male') : patient.gender === 'FEMALE' ? t('table.female') : t('table.other')}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="px-8 py-5 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className="text-xl font-bold text-foreground">{patient.totalVisits}</span>
                          <span className="text-xs font-medium text-muted-foreground leading-none">{t('times')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-8 py-5">
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-foreground text-xs">
                            <CalendarBlankIcon className="h-3.5 w-3.5 text-muted-foreground" />
                            {formatDate(patient.lastVisitDate)}
                          </div>
                          <div className="text-xs text-muted-foreground font-bold truncate max-w-[200px] italic opacity-80" title={patient.lastServiceName || ''}>
                            {patient.lastServiceName || '--'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-8 py-5 text-right">
                        <Button
                          aria-label={tIcon('next')}
                          variant="ghost"
                          size="sm"
                          className="h-10 w-10 rounded-xl hover:bg-primary hover:text-primary-foreground transition-all duration-300"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPatient(patient);
                          }}
                        >
                          <CaretRightIcon className="h-5 w-5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {!loading && total > 0 && (
              <div className="px-8 py-5 bg-surface/30 border-t border-border flex justify-between items-center flex-wrap gap-4">
                <span className="text-xs font-medium text-muted-foreground">
                  {t('showingCount', { count: patients.length, total: total })}
                </span>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                      className="h-9 px-3 rounded-xl border-border text-muted-ink hover:bg-surface font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <CaretLeftIcon className="h-4 w-4 mr-1" />
                      {tCommon('previous')}
                    </Button>
                    <span className="text-xs font-bold text-muted-foreground bg-muted px-3 py-1.5 rounded-xl">
                      {page} / {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                      className="h-9 px-3 rounded-xl border-border text-muted-ink hover:bg-surface font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {tCommon('next')}
                      <CaretRightIcon className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <DoctorPatientDrawer
        patient={selectedPatient}
        open={!!selectedPatient}
        onOpenChange={(isOpen) => !isOpen && setSelectedPatient(null)}
      />
    </div>
  );
}
