import { queryOptions, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { CONVERT_RATE_LARGE, CONVERT_RATE_SMALL, TOPUP_RATE } from '@/lib/paypal';

export type ServiceRates = {
  topup_rate: number;
  convert_rate_small: number;
  convert_rate_large: number | null;
};

export const DEFAULT_RATES: ServiceRates = {
  topup_rate: TOPUP_RATE,
  convert_rate_small: CONVERT_RATE_SMALL,
  convert_rate_large: CONVERT_RATE_LARGE,
};

export const ratesQuery = queryOptions({
  queryKey: ['settings', 'rates'],
  queryFn: async (): Promise<ServiceRates> => {
    const { data, error } = await supabase
      .from('settings')
      .select('topup_rate, convert_rate_small, convert_rate_large')
      .eq('id', true)
      .maybeSingle();
    if (error || !data) return DEFAULT_RATES;
    return {
      topup_rate: Number(data.topup_rate) > 0 ? Number(data.topup_rate) : TOPUP_RATE,
      convert_rate_small: Number(data.convert_rate_small) > 0 ? Number(data.convert_rate_small) : CONVERT_RATE_SMALL,
      convert_rate_large:
        data.convert_rate_large !== null && Number(data.convert_rate_large) > 0
          ? Number(data.convert_rate_large)
          : null,
    };
  },
  staleTime: 60_000,
});

export function useRates(): ServiceRates {
  const { data } = useQuery(ratesQuery);
  return data ?? DEFAULT_RATES;
}
