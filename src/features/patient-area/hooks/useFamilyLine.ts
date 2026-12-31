import { useTranslations } from 'next-intl';
import type { FamilyMember } from '../api/types';

/** "Child, 6 years old" */
export function useFamilyLine() {
  const t = useTranslations('portal.who');
  const tDomain = useTranslations('domain');
  return ({ isSelf, relation, age }: Pick<FamilyMember, 'isSelf' | 'relation' | 'age'>) =>
    [
      isSelf ? t('me') : relation && tDomain(`relation.${relation}`),
      age !== null && tDomain('age.years', { count: age }),
    ]
      .filter(Boolean)
      .join(', ');
}
