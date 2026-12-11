export type Zone = { id: number; name: string };

export type ZoneRate = { from_zone_id: number; to_zone_id: number; price: number };

export type CourierStatus =
  | 'pending_payment'
  | 'searching'
  | 'assigned'
  | 'picked_up'
  | 'delivered'
  | 'cancelled';

export type CourierRequest = {
  id: number;
  status: CourierStatus;
  from_zone: string | null;
  to_zone: string | null;
  pickup_address: string;
  dropoff_address: string;
  recipient_name: string;
  recipient_phone: string;
  package_description: string | null;
  price: number;
  payment_method: string;
  courier_name: string | null;
  estimated_pickup_at: string | null;
  estimated_delivery_at: string | null;
  created_at: string;
};
