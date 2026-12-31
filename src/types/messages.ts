export const MESSAGE_CHANNELS = ['SMS', 'ZALO'] as const;
/** How a patient gets reminders. */
export type MessageChannel = (typeof MESSAGE_CHANNELS)[number];
