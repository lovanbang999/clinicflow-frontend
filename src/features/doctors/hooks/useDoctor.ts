'use client';

import { useState, useEffect, useCallback } from 'react';
import { doctorsApi } from '@/features/doctors/api/doctors';
import { Doctor } from '@/types';
import { useApiHandler } from '@/hooks/useApiHandler';
import { useErrorText } from '@/hooks/useErrorText';

export function useDoctor(id: string) {
  const { errorText } = useErrorText();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const { execute, isLoading, error: apiError } = useApiHandler();
  const [error, setError] = useState<string | null>(null);

  const fetchDoctor = useCallback(async () => {
    if (!id) return;
    
    setError(null);
    const data = await execute(
      () => doctorsApi.getById(id),
      { 
        errorFallbackMsg: 'fetchDoctorInfoError',
        onError: (err) => setError(errorText(err))
      }
    );
    if (data) setDoctor(data);
  }, [id, execute, errorText]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDoctor();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchDoctor]);

  return { 
    doctor, 
    isLoading, 
    error: error || (apiError ? errorText(apiError) : null) 
  };
}
