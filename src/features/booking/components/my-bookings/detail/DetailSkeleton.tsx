'use client';

import React from 'react';

export function DetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      {/* Back header skeleton */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-muted animate-pulse" />
        <div className="h-5 w-40 rounded bg-muted animate-pulse" />
      </div>
      
      {/* Hero skeleton */}
      <div className="bg-card rounded-2xl border border-border shadow-sm p-5 space-y-3 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-muted" />
          <div className="space-y-2 flex-1">
            <div className="h-5 w-48 bg-muted rounded" />
            <div className="h-4 w-28 bg-muted rounded" />
          </div>
        </div>
      </div>
      
      {/* Sections skeleton */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card rounded-2xl border border-border shadow-sm p-4 space-y-3 animate-pulse">
          <div className="h-3 w-20 bg-surface rounded mb-2" />
          {[1, 2].map((j) => (
            <div key={j} className="flex items-center gap-3 py-2 border-t border-border first:border-0">
              <div className="w-8 h-8 rounded-lg bg-muted shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3 w-20 bg-muted rounded" />
                <div className="h-4 w-32 bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
