'use client';

import type { ComponentType } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * A page that opens one item from its address. It starts again when the address
 * asks for another one, so a notification also works for whoever is on the page.
 */
export function askedPage(name: string, Page: ComponentType<{ asked: string | null }>) {
  return function AskedPage() {
    const asked = useSearchParams().get(name);
    return <Page key={asked} asked={asked} />;
  };
}
