import { Surface } from '@/components/core/Surface';
import { cn } from '@/lib/utils';
import type { AppMessages } from '@/i18n/messages';

type Words = AppMessages['domain']['queue'];

interface QueueBoardProps {
  /** The two languages, the clinic's own first. The TV has nobody to press a switch. */
  words: readonly [Words, Words];
  rooms: readonly {
    id: string;
    /** The room in both languages. */
    name: readonly [string, string];
    current: string | null;
    next: readonly string[];
  }[];
  className?: string;
}

/** Numbers called on the waiting room TV, in two languages at the same time. */
export function QueueBoard({ words, rooms, className }: QueueBoardProps) {
  const both = (key: keyof Words) => (
    <>
      <span className="block">{words[0][key]}</span>
      <span className="block text-[0.75em] font-medium text-muted-foreground">{words[1][key]}</span>
    </>
  );

  return (
    <div
      data-theme="dark"
      className={cn('flex flex-col gap-6 bg-canvas p-7 text-foreground', className)}
    >
      <h1 className="text-[30px] font-bold leading-tight">{both('title')}</h1>
      <div className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
        {rooms.map((room) => (
          <Surface
            as="section"
            look="flat"
            padding="none"
            key={room.id}
            className="p-6 text-[20px]"
          >
            <h2 className="text-[27px] font-semibold leading-tight">
              <span className="block">{room.name[0]}</span>
              <span className="block text-[0.75em] font-medium text-muted-foreground">
                {room.name[1]}
              </span>
            </h2>
            <div className="my-5 rounded-2xl bg-primary px-6 py-5 text-primary-foreground [--muted-foreground:currentColor]">
              {room.current ? (
                <>
                  <div className="font-semibold">{both('nowServing')}</div>
                  <p className="text-[96px] font-bold leading-none tracking-[-0.05em]">
                    {room.current}
                  </p>
                </>
              ) : (
                <div className="font-semibold">{both('none')}</div>
              )}
            </div>
            {room.next.length > 0 && (
              <div className="flex items-start justify-between gap-4">
                <div>{both('next')}</div>
                <p className="text-right font-semibold">{room.next.join(', ')}</p>
              </div>
            )}
          </Surface>
        ))}
      </div>
    </div>
  );
}
