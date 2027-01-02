import Image from 'next/image';
import { Avatar } from '@/components/core/Avatar';
import { cn } from '@/lib/utils';
import { resolveMediaUrl } from '@/lib/utils/media-url';

/** The name always stands next to it. */
export function DoctorPhoto({
  doctor,
  className,
}: {
  doctor: { fullName: string; avatar: string | null };
  className?: string;
}) {
  const source = resolveMediaUrl(doctor.avatar);
  if (!source) return <Avatar name={doctor.fullName} className={cn('size-12', className)} />;
  return (
    <Image
      src={source}
      alt=""
      width={96}
      height={96}
      className={cn('size-12 shrink-0 rounded-full object-cover', className)}
    />
  );
}
