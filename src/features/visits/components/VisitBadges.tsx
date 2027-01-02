'use client';

import { PriorityBadge } from '@/components/clinic/Person';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import type { BoardVisit } from '@/types';
import { visitStep } from '../utils/visit-step';

export function VisitStatusBadge({ visit }: { visit: BoardVisit }) {
  return <StatusBadge kind="visit" status={visitStep(visit)} />;
}

export function VisitBadges({ visit }: { visit: BoardVisit }) {
  return (
    <>
      <VisitStatusBadge visit={visit} />
      <PriorityBadge {...visit} />
    </>
  );
}
