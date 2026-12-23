import { Capacitor } from '@capacitor/core';

const DEFAULT_REMOTE_API_BASE =
  'https://ais-pre-wbwok6c7k3k6dwdirmi3iq-935913207997.us-east1.run.app';

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBase) {
    return `${configuredBase.replace(/\/+$/, '')}${normalized}`;
  }

  if (Capacitor.isNativePlatform()) {
    return `${DEFAULT_REMOTE_API_BASE}${normalized}`;
  }

  return normalized;
}
