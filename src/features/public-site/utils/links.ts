/** The booking page of the patient area. People who are not signed in come back to it afterwards. */
export const bookingLink = (doctorId: string, time?: { date: string; startTime: string } | null) =>
  `/patient/book?${new URLSearchParams({ doctorId, ...(time && { date: time.date, time: time.startTime }) })}`;

export const phoneLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** The page to ask for services, with these ones already chosen. */
export const servicesLink = (ids: string[]) =>
  `/patient/services?${new URLSearchParams(ids.map((id) => ['serviceId', id]))}`;
