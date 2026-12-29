'use client';

import { useTranslations } from 'next-intl';
import { 
  HeartbeatIcon, 
  LightbulbIcon, 
  HandshakeIcon,
  UsersIcon,
} from '@phosphor-icons/react';
import Image from 'next/image';
import { BRAND_NAME } from '@/lib/seo/site';

export function AboutPageContent() {
  const t = useTranslations('landing.about');
  const tHero = useTranslations('landing.hero');

  return (
    <div className="bg-card">
      {/* Header Section */}
      <section className="relative pt-16 md:pt-20 pb-16 md:pb-24 overflow-hidden bg-soft">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden -z-10">
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-4 sm:mb-6">
            {t('title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-ink max-w-3xl mx-auto font-medium leading-relaxed">
            {t('subtitle')}
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-center">
            <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] rounded-2xl md:rounded-2xl overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-soft z-10"></div>
              <Image 
                src="/images/about-medical-team.png" 
                alt={`${BRAND_NAME} medical team`} 
                className="absolute inset-0 w-full h-full object-cover"
                fill
                priority
              />
            </div>
            <div className="space-y-6 md:space-y-8">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground leading-tight">
                {t('story.title')}
              </h2>
              <div className="space-y-4 md:space-y-6 text-base sm:text-lg text-muted-ink leading-relaxed">
                <p>{t('story.p1')}</p>
                <p>{t('story.p2')}</p>
              </div>
              <div className="pt-2 md:pt-4">
                <div className="p-5 md:p-6 bg-soft rounded-2xl md:rounded-3xl border border-primary/25">
                  <h3 className="text-primary font-bold text-base md:text-lg mb-2 flex items-center gap-2">
                    <HeartbeatIcon weight="fill" className="text-lg md:text-xl" />
                    {t('mission.title')}
                  </h3>
                  <p className="text-muted-ink font-medium italic text-sm md:text-base">
                    &quot;{t('mission.desc')}&quot;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 md:py-20 bg-foreground text-card rounded-2xl md:rounded-[60px] mx-4 lg:mx-8 my-10 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-8 relative z-10 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-10 md:mb-16">{t('stats.title')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            <div className="space-y-1 md:space-y-2">
              <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary">{tHero('stat1Num')}</div>
              <div className="text-muted-foreground font-medium text-xs md:text-xs">{t('stats.doctors')}</div>
            </div>
            <div className="space-y-1 md:space-y-2">
              <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary">{tHero('stat2Num')}</div>
              <div className="text-muted-foreground font-medium text-xs md:text-xs">{t('stats.patients')}</div>
            </div>
            <div className="space-y-1 md:space-y-2">
              <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary">15k+</div>
              <div className="text-muted-foreground font-medium text-xs md:text-xs">{t('stats.appointments')}</div>
            </div>
            <div className="space-y-1 md:space-y-2">
              <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary">5+</div>
              <div className="text-muted-foreground font-medium text-xs md:text-xs">{t('stats.locations')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 md:py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:text-center md:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">{t('values.title')}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            <div className="p-8 md:p-10 bg-surface rounded-2xl md:rounded-2xl border border-border transition-all hover:bg-card hover:shadow-2xl group">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-card rounded-2xl flex items-center justify-center mb-6 md:mb-8 text-primary shadow-sm transition-transform duration-300">
                <UsersIcon weight="fill" className="text-2xl md:text-3xl" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-foreground mb-3 md:mb-4">{t('values.v1.title')}</h3>
              <p className="text-muted-foreground leading-relaxed text-base md:text-lg">{t('values.v1.desc')}</p>
            </div>
            <div className="p-8 md:p-10 bg-surface rounded-2xl md:rounded-2xl border border-border transition-all hover:bg-card hover:shadow-2xl group">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-card rounded-2xl flex items-center justify-center mb-6 md:mb-8 text-primary shadow-sm transition-transform duration-300">
                <LightbulbIcon weight="fill" className="text-2xl md:text-3xl" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-foreground mb-3 md:mb-4">{t('values.v2.title')}</h3>
              <p className="text-muted-foreground leading-relaxed text-base md:text-lg">{t('values.v2.desc')}</p>
            </div>
            <div className="p-8 md:p-10 bg-surface rounded-2xl md:rounded-2xl border border-border transition-all hover:bg-card hover:shadow-2xl group">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-card rounded-2xl flex items-center justify-center mb-6 md:mb-8 text-primary shadow-sm transition-transform duration-300">
                <HandshakeIcon weight="fill" className="text-2xl md:text-3xl" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-foreground mb-3 md:mb-4">{t('values.v3.title')}</h3>
              <p className="text-muted-foreground leading-relaxed text-base md:text-lg">{t('values.v3.desc')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
