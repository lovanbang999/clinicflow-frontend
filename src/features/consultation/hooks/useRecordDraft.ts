import { useCallback, useEffect, useRef, useState } from 'react';
import { visitsApi, type RecordInput } from '@/features/visits/api/visits';
import { ApiError } from '@/lib/api/client';
import type { VisitDetail, VisitRecord } from '@/types';

const SAVE_AFTER_MS = 1200;

export type DraftField = Exclude<keyof RecordInput, 'version'>;
export type DraftStatus = 'saved' | 'dirty' | 'saving' | 'failed' | 'conflict';
type Changes = Omit<RecordInput, 'version'>;

const isSame = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Saves the record while the doctor types, one request at a time. When somebody
 * else changed other parts in the meantime both stay. When it was the same part,
 * nothing is overwritten until the doctor has chosen.
 */
export function useRecordDraft(record: VisitRecord, visitId: string, onSaved: (visit: VisitDetail) => void) {
  const [local, setLocal] = useState<Changes>({});
  const [status, setStatus] = useState<DraftStatus>('saved');
  const [conflict, setConflict] = useState<{ fields: DraftField[]; latest: VisitDetail } | null>(null);
  const pending = useRef<Changes>({});
  const known = useRef(record);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const running = useRef<Promise<boolean>>(Promise.resolve(true));
  const isStopped = useRef(false);
  const savedRef = useRef(onSaved);
  useEffect(() => {
    savedRef.current = onSaved;
  });

  /**
   * A newer visit, from an action here or from somebody else. What is still being
   * typed stays, and keeps its old version, so that a real clash is noticed.
   */
  const adopt = useCallback((visit: VisitDetail) => {
    const theirs = visit.medicalRecord;
    if (theirs) {
      const old = known.current;
      const isOutdated = (field: DraftField) => !(field in pending.current) && !isSame(theirs[field], old[field]);
      setLocal((now) =>
        (Object.keys(now) as DraftField[]).some(isOutdated)
          ? Object.fromEntries(Object.entries(now).filter(([field]) => !isOutdated(field as DraftField)))
          : now,
      );
      if (!Object.keys(pending.current).length) known.current = theirs;
    }
    savedRef.current(visit);
  }, []);

  const send = useCallback(async (): Promise<boolean> => {
    const changes = pending.current;
    if (isStopped.current) return false;
    if (!Object.keys(changes).length) return true;
    pending.current = {};
    setStatus('saving');
    const save = () => visitsApi.saveRecord(visitId, { ...changes, version: known.current.version });
    try {
      let saved: VisitDetail;
      try {
        saved = await save();
      } catch (error) {
        if (!(error instanceof ApiError) || error.messageCode !== 'EMR.VERSION_CONFLICT') throw error;
        const latest = await visitsApi.get(visitId);
        if (!latest.medicalRecord) throw error;
        const theirs = latest.medicalRecord;
        const fields = (Object.keys(changes) as DraftField[]).filter(
          (field) => !isSame(theirs[field], known.current[field]) && !isSame(theirs[field], changes[field]),
        );
        if (fields.length) {
          pending.current = { ...changes, ...pending.current };
          isStopped.current = true;
          setConflict({ fields, latest });
          setStatus('conflict');
          return false;
        }
        known.current = theirs;
        saved = await save();
      }
      if (saved.medicalRecord) known.current = saved.medicalRecord;
      savedRef.current(saved);
      setStatus(Object.keys(pending.current).length ? 'dirty' : 'saved');
      return true;
    } catch {
      pending.current = { ...changes, ...pending.current };
      setStatus('failed');
      return false;
    }
  }, [visitId]);

  /** Saves now what is still waiting. False when it did not work. */
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    running.current = running.current.then(send);
    return running.current;
  }, [send]);

  const set = useCallback(
    (changes: Changes) => {
      pending.current = { ...pending.current, ...changes };
      setLocal((now) => ({ ...now, ...changes }));
      if (isStopped.current) return;
      setStatus('dirty');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_AFTER_MS);
    },
    [flush],
  );

  const resolve = useCallback(
    (keep: 'mine' | 'theirs') => {
      if (!conflict) return;
      if (keep === 'theirs') {
        const without = (changes: Changes) =>
          Object.fromEntries(
            Object.entries(changes).filter(([field]) => !conflict.fields.includes(field as DraftField)),
          ) as Changes;
        pending.current = without(pending.current);
        setLocal(without);
      }
      isStopped.current = false;
      setConflict(null);
      if (conflict.latest.medicalRecord) known.current = conflict.latest.medicalRecord;
      savedRef.current(conflict.latest);
      setStatus(Object.keys(pending.current).length ? 'dirty' : 'saved');
      void flush();
    },
    [conflict, flush],
  );

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (Object.keys(pending.current).length) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      void flush();
    };
  }, [flush]);

  return { form: { ...record, ...local } as VisitRecord, set, flush, adopt, status, conflict, resolve };
}

export type RecordDraft = ReturnType<typeof useRecordDraft>;
