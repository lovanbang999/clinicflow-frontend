import { PolicyPage } from '@/features/public-site/pages/PolicyPage';
import { policyMetadata, policyTexts, type PolicyProps } from '../policy';

export const generateMetadata = policyMetadata('privacy');

export default async function Page(props: PolicyProps) {
  return <PolicyPage policy="privacy" texts={await policyTexts(props)} />;
}
