import { PolicyPage } from '@/features/public-site/pages/PolicyPage';
import { policyMetadata, policyTexts, type PolicyProps } from '../policy';

export const generateMetadata = policyMetadata('booking');

export default async function Page(props: PolicyProps) {
  return <PolicyPage policy="booking" texts={await policyTexts(props)} />;
}
