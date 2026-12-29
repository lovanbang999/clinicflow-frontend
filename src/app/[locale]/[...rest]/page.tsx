import { notFound } from 'next/navigation';

/** An address no other page has: shows not-found in the language of the address. */
export default function UnknownPage() {
  notFound();
}
