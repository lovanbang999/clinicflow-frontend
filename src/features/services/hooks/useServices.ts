'use client';

import { useState, useEffect } from 'react';
import { servicesApi } from '@/features/services/api/services';
import { Service } from '@/types/service';
import { useApiHandler } from '@/hooks/useApiHandler';

interface UseServicesParams {
  isActive?: boolean;
  search?: string;
  categoryType?: 'EXAMINATION' | 'LAB';
  performedBy?: 'TECHNICIAN' | 'DOCTOR';
}

export function useServices(params: UseServicesParams = {}) {
  const { isActive, search, categoryType, performedBy } = params;
  const [services, setServices] = useState<Service[]>([]);
  const { execute, isLoading, error } = useApiHandler();

  useEffect(() => {
    const fetchServices = async () => {
      await execute(
        async () => {
          const data = await servicesApi.getAll({ isActive, search, categoryType, performedBy });
          setServices(data);
        },
        {
          errorFallbackMsg: 'genericErrorTitle',
        }
      );
    };

    const timer = setTimeout(() => {
      void fetchServices();
    }, 0);
    return () => clearTimeout(timer);
  }, [isActive, search, categoryType, performedBy, execute]);

  return { services, isLoading, error };
}
