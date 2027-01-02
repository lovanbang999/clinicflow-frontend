import Image from 'next/image';

/** The mark without its tile. The dark theme has its own colours. */
export const LogoMark = () => (
  <>
    <Image src="/logo-mark.svg" alt="" width={32} height={32} priority className="dark:hidden" />
    <Image src="/logo-mark-dark.svg" alt="" width={32} height={32} priority className="hidden dark:block" />
  </>
);
