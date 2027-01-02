import Image from 'next/image';
import { Avatar } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { resolveMediaUrl } from '@/lib/utils/media-url';

/** A portrait that fills its frame. The name always stands next to it. */
export function DoctorFigure({
  doctor,
  sizes,
  className,
}: {
  doctor: { fullName: string; avatar: string | null };
  sizes: string;
  className?: string;
}) {
  const source = resolveMediaUrl(doctor.avatar);
  return (
    <div className={cn('relative grid place-items-center overflow-hidden bg-avatar-soft', className)}>
      {source ? (
        <Image src={source} alt="" fill sizes={sizes} className="object-cover object-[50%_12%]" />
      ) : (
        <Avatar name={doctor.fullName} className="size-20 text-2xl" />
      )}
    </div>
  );
}
