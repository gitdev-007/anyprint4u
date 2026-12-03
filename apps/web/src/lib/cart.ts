export interface CartItem {
  cartItemId: string;
  productId: string;
  title: string;
  serviceName: string;
  weightBadge: string;
  image: string;
  finish: string;
  quantityLabel: string;
  quantityNumber: number;
  printing: string;
  spotUv: string;
  foil: string;
  cutting: string;
  designMode: 'upload' | 'designer' | 'preflight';
  deliveryMode: 'delivery' | 'pickup';
  artworkFileId: string | null;
  artworkFilename: string | null;
  artworkNotes: string;
  shareLater: boolean;
  estimatedSubtotalInr: number;
  addedAt: string;
}

const CART_STORAGE_KEY = 'shree_print_cart_v1';
export const CART_UPDATED_EVENT = 'shree:cart-updated';

function emitCartUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
  }
}

export function getCartItems(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function saveCartItems(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    emitCartUpdated();
  } catch {
    // Ignore storage quota errors
  }
}

export function addToCart(item: Omit<CartItem, 'cartItemId' | 'addedAt'>): CartItem {
  const items = getCartItems();
  const next: CartItem = {
    ...item,
    cartItemId:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `cart-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    addedAt: new Date().toISOString(),
  };
  saveCartItems([...items, next]);
  return next;
}

export function removeFromCart(cartItemId: string): CartItem[] {
  const next = getCartItems().filter((item) => item.cartItemId !== cartItemId);
  saveCartItems(next);
  return next;
}

export function clearCart(): void {
  saveCartItems([]);
}

export function getCartCount(): number {
  return getCartItems().length;
}

export function getCartTotals(items: CartItem[]): {
  subtotalInr: number;
  gstInr: number;
  totalInr: number;
} {
  const subtotalInr = items.reduce((sum, item) => sum + item.estimatedSubtotalInr, 0);
  const gstInr = Math.round(subtotalInr * 0.18);
  return {
    subtotalInr,
    gstInr,
    totalInr: subtotalInr + gstInr,
  };
}

export function parseQuantityNumber(quantityLabel: string): number {
  const match = quantityLabel.replace(/,/g, '').match(/\d+/);
  const num = match ? Number.parseInt(match[0], 10) : 100;
  return Number.isFinite(num) && num > 0 ? num : 100;
}

export function estimateConfiguredPriceInr(input: {
  serviceName: string;
  weightBadge: string;
  quantityLabel: string;
  printing: string;
  spotUv: string;
  foil: string;
  cutting: string;
  designMode: 'upload' | 'designer' | 'preflight';
}): number {
  const qty = parseQuantityNumber(input.quantityLabel);
  const serviceLower = input.serviceName.toLowerCase();

  let unitRate = 1.6;
  if (serviceLower.includes('visiting')) {
    unitRate = input.weightBadge.includes('500')
      ? 2.8
      : input.weightBadge.includes('800') || input.weightBadge.includes('metal')
        ? 6.5
        : 1.8;
  } else if (serviceLower.includes('flyer') || serviceLower.includes('brochure')) {
    unitRate = 4.5;
  } else if (serviceLower.includes('packaging') || serviceLower.includes('box')) {
    unitRate = 18;
  } else if (serviceLower.includes('poster') || serviceLower.includes('banner')) {
    unitRate = 45;
  } else if (serviceLower.includes('gifting')) {
    unitRate = 180;
  } else if (serviceLower.includes('stationery')) {
    unitRate = 5.5;
  }

  let subtotal = Math.max(450, Math.round(qty * unitRate));

  if (/both|front\s*&\s*back/i.test(input.printing)) {
    subtotal = Math.round(subtotal * 1.25);
  }
  if (!/^(no |none|not applicable)/i.test(input.spotUv)) {
    subtotal += /both/i.test(input.spotUv) ? 450 : 280;
  }
  if (!/^(no |none|not applicable)/i.test(input.foil)) {
    subtotal += 420;
  }
  if (/rounded|die-cut|custom/i.test(input.cutting)) {
    subtotal += /die-cut|custom/i.test(input.cutting) ? 550 : 200;
  }
  if (input.designMode === 'designer') {
    subtotal += 499;
  }

  return Math.round(subtotal);
}
