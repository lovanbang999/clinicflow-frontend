import { createElement } from 'react';
import type { IconProps } from '@phosphor-icons/react';
import { getServiceIcon } from '@/lib/utils/service-icons';

type ServiceIconProps = IconProps & { service: Parameters<typeof getServiceIcon>[0] };

/** The icon chosen for a service, or the one of its category. */
export const ServiceIcon = ({ service, ...props }: ServiceIconProps) =>
  createElement(getServiceIcon(service), props);
