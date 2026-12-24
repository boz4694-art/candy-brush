import { BoosterType, PlayerSave, ShopProduct } from '../game/types';

export const PLAY_STORE_PRODUCTS: ShopProduct[] = [
  {
    id: 'holiday_bundle',
    sku: 'candy_brush_holiday_bundle',
    priceTRY: '₺89,99',
    priceUSD: '$2.99',
    coins: 1000,
    boosters: { hammer: 5, rowBrush: 3, rainbow: 3 },
    unlimitedLivesHours: 24,
    highlight: true,
    category: 'bundle',
  },
  {
    id: 'starter_pack',
    sku: 'candy_brush_starter_pack',
    priceTRY: '₺49,99',
    priceUSD: '$1.99',
    coins: 400,
    boosters: { hammer: 3, rowBrush: 2, rainbow: 1 },
    category: 'bundle',
  },
  {
    id: 'no_ads',
    sku: 'candy_brush_no_ads',
    priceTRY: '₺99,99',
    priceUSD: '$3.49',
    coins: 200,
    noAds: true,
    category: 'pass',
  },
  {
    id: 'unlimited_lives_24h',
    sku: 'candy_brush_unlimited_lives_1d',
    priceTRY: '₺39,99',
    priceUSD: '$1.49',
    unlimitedLivesHours: 24,
    category: 'pass',
  },
  {
    id: 'coins_250',
    sku: 'candy_brush_coins_250',
    priceTRY: '₺24,99',
    priceUSD: '$0.99',
    coins: 250,
    category: 'coins',
  },
  {
    id: 'coins_750',
    sku: 'candy_brush_coins_750',
    priceTRY: '₺59,99',
    priceUSD: '$2.29',
    coins: 750,
    category: 'coins',
  },
];

export interface CoinBoosterOffer {
  id: 'coin_hammer' | 'coin_rowBrush' | 'coin_shuffle' | 'coin_rainbow' | 'coin_all_pack';
  cost: number;
  grants: Partial<Record<BoosterType, number>>;
  primaryBooster: Exclude<BoosterType, 'extraMoves'>;
  isBundle?: boolean;
  savePct?: number;
}

export const COIN_BOOSTER_OFFERS: CoinBoosterOffer[] = [
  {
    id: 'coin_hammer',
    cost: 100,
    grants: { hammer: 1 },
    primaryBooster: 'hammer',
  },
  {
    id: 'coin_rowBrush',
    cost: 120,
    grants: { rowBrush: 1 },
    primaryBooster: 'rowBrush',
  },
  {
    id: 'coin_shuffle',
    cost: 90,
    grants: { shuffle: 1 },
    primaryBooster: 'shuffle',
  },
  {
    id: 'coin_rainbow',
    cost: 150,
    grants: { rainbow: 1 },
    primaryBooster: 'rainbow',
  },
  {
    id: 'coin_all_pack',
    cost: 360,
    grants: { hammer: 1, rowBrush: 1, shuffle: 1, rainbow: 1 },
    primaryBooster: 'rainbow',
    isBundle: true,
    savePct: 22,
  },
];

export function applyCoinBoosterOffer(save: PlayerSave, offer: CoinBoosterOffer): PlayerSave | null {
  if (save.coins < offer.cost) return null;
  const boosters: Record<BoosterType, number> = { ...save.boosters };
  (Object.keys(offer.grants) as BoosterType[]).forEach((k) => {
    boosters[k] = (boosters[k] || 0) + (offer.grants[k] || 0);
  });
  return {
    ...save,
    coins: save.coins - offer.cost,
    boosters,
  };
}

export interface PurchaseResult {
  success: boolean;
  orderId: string;
  via: 'play-billing' | 'preview';
}

interface DigitalGoodsService {
  getDetails: (itemIds: string[]) => Promise<Array<{ itemId: string; title: string; price?: { value: string; currency: string } }>>;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (serviceProvider: string) => Promise<DigitalGoodsService>;
  }
}

export async function isGooglePlayBillingAvailable(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.getDigitalGoodsService) return false;
  try {
    await window.getDigitalGoodsService('https://play.google.com/billing');
    return true;
  } catch {
    return false;
  }
}

/**
 * Initiates a Google Play Billing purchase when hosted inside a TWA / Play Store wrapper.
 * Falls back cleanly to a preview receipt flow in standard web preview environments.
 */
export async function purchaseProduct(product: ShopProduct): Promise<PurchaseResult> {
  const hasPlay = await isGooglePlayBillingAvailable();
  if (hasPlay) {
    try {
      const request = new PaymentRequest(
        [{ supportedMethods: 'https://play.google.com/billing', data: { sku: product.sku } }],
        { total: { label: product.id, amount: { currency: 'USD', value: product.priceUSD.replace('$', '') } } }
      );
      const response = await request.show();
      await response.complete('success');
      return {
        success: true,
        orderId: `GPA.${Date.now().toString().slice(-10)}`,
        via: 'play-billing',
      };
    } catch {
      return { success: false, orderId: '', via: 'play-billing' };
    }
  }

  // Preview fulfillment so every button works seamlessly while testing
  await new Promise((res) => setTimeout(res, 220));
  return {
    success: true,
    orderId: `PREVIEW-${product.sku.slice(-6).toUpperCase()}-${Date.now().toString().slice(-5)}`,
    via: 'preview',
  };
}

export function applyProductEntitlement(save: PlayerSave, product: ShopProduct, orderId: string): PlayerSave {
  const boosters: Record<BoosterType, number> = { ...save.boosters };
  if (product.boosters) {
    (Object.keys(product.boosters) as BoosterType[]).forEach((k) => {
      boosters[k] = (boosters[k] || 0) + (product.boosters![k] || 0);
    });
  }
  const now = Date.now();
  const baseUnlimited = Math.max(now, save.unlimitedLivesUntil || 0);
  const unlimitedLivesUntil = product.unlimitedLivesHours
    ? baseUnlimited + product.unlimitedLivesHours * 60 * 60 * 1000
    : save.unlimitedLivesUntil;

  return {
    ...save,
    coins: save.coins + (product.coins || 0),
    boosters,
    noAds: save.noAds || !!product.noAds,
    unlimitedLivesUntil,
    lives: product.unlimitedLivesHours ? save.maxLives : save.lives,
    purchaseReceipts: [
      { sku: product.sku, orderId, at: now },
      ...save.purchaseReceipts.slice(0, 19),
    ],
  };
}
