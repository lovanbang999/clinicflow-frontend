/** Fired in the window when something happened that the lists on screen do not show yet. */
export const NEWS_EVENT = 'clinic-news';

export const announceNews = () => window.dispatchEvent(new Event(NEWS_EVENT));
