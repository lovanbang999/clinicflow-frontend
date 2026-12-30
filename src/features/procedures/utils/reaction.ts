import type { IncidentInput } from '@/features/safety/api/safety';
import type { VisitOrder } from '@/types';

/** What an incident report after a reaction can already say. */
export function reactionIncident(
  order: Pick<VisitOrder, 'id' | 'serviceName' | 'procedure'>,
  visit: { id: string; patientProfile: { id: string } },
  reaction: string,
): Partial<IncidentInput> {
  const medicine = order.procedure?.medicines.find(({ lot }) => lot);
  return {
    kind: medicine ? 'DRUG_REACTION' : 'PROCEDURE',
    visitId: visit.id,
    orderId: order.id,
    patientProfileId: visit.patientProfile.id,
    medicine: medicine && [medicine.name, medicine.lot].filter(Boolean).join(', '),
    what: `${order.serviceName}: ${reaction}`,
  };
}
