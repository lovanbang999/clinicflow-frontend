import { useCallback } from 'react';
import { useLocale } from 'next-intl';

interface OrderedTest {
  testName?: string | null;
  service?: { name?: string | null } | null;
}

/**
 * An order keeps the Vietnamese name the test had when it was ordered. Other languages show the
 * translated name from the catalogue. Printed records use `testName` directly.
 */
export function useTestName() {
  const locale = useLocale();

  return useCallback(
    (order: OrderedTest) =>
      (locale === 'vi' ? order.testName || order.service?.name : order.service?.name || order.testName) ?? '',
    [locale],
  );
}
