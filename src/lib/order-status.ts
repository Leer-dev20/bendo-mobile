import type { OrderStatus } from '@/lib/types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'En attente de paiement',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête',
  picked_up: 'En livraison',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export const STATUS_COLORS: Record<OrderStatus, { bg: string; fg: string }> = {
  pending_payment: { bg: '#EFE5D3', fg: '#5B4A3A' },
  confirmed: { bg: '#FFE9B0', fg: '#5B3A12' },
  preparing: { bg: '#FFE0B2', fg: '#7C2D0A' },
  ready: { bg: '#DDF3E5', fg: '#14703F' },
  picked_up: { bg: '#FDEBDD', fg: '#9A3412' },
  delivered: { bg: '#14703F', fg: '#FFFFFF' },
  cancelled: { bg: '#FDE2E2', fg: '#B91C1C' },
};