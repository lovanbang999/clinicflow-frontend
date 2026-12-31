import { PolicyPage } from '@/features/public-site/pages/PolicyPage';
import { policyMetadata, policyTexts, type PolicyProps } from '../policy';

export const generateMetadata = policyMetadata('terms');

export default async function Page(props: PolicyProps) {
  return <PolicyPage policy="terms" texts={await policyTexts(props)} />;
}
