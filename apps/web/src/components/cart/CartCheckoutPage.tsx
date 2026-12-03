import { useEffect, useState } from 'react';
import {
  CART_UPDATED_EVENT,
  clearCart,
  getCartItems,
  getCartTotals,
  removeFromCart,
  type CartItem,
} from '../../lib/cart';
import { getAccessToken, getAuthState, loginWithRedirect } from '../../lib/auth';
import {
  ApiClientError,
  checkoutOrder,
  claimMyOrder,
  createOrderPayment,
  fetchMyProfile,
  verifyOrderPayment,
  type StoredOrder,
} from '../../lib/api';
import { normalizePhoneInput } from '../../lib/formatters';

const PENDING_ORDER_KEY = 'shree_pending_payment_order_v1';

interface SavedPlacedOrder {
  order: StoredOrder;
  claimToken: string;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CartCheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [placing, setPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<SavedPlacedOrder | null>(null);
  const [paying, setPaying] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);

  useEffect(() => {
    const syncCart = () => setItems(getCartItems());
    syncCart();
    window.addEventListener(CART_UPDATED_EVENT, syncCart);
    return () => window.removeEventListener(CART_UPDATED_EVENT, syncCart);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      // Restore placed order if returning from Auth0 sign-in (?orderId=...)
      const params = new URLSearchParams(window.location.search);
      const orderIdParam = params.get('orderId');
      let restored: SavedPlacedOrder | null = null;
      try {
        const raw = window.sessionStorage.getItem(PENDING_ORDER_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedPlacedOrder;
          if (!orderIdParam || parsed.order?.id === orderIdParam) {
            restored = parsed;
            if (active && orderIdParam) setPlacedOrder(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }

      const auth = await getAuthState();
      if (!active) return;
      setIsAuthenticated(auth.isAuthenticated);

      if (auth.isAuthenticated && auth.user) {
        const uEmail = auth.user.email ?? '';
        const uName = auth.user.name ?? '';
        setUserEmail(uEmail);
        setUserName(uName);
        setEmail((prev) => prev || uEmail);
        setName((prev) => prev || uName);

        const token = await getAccessToken();
        if (!active || !token) return;

        try {
          const profile = await fetchMyProfile(token);
          if (!active) return;
          if (profile.name) setName((prev) => prev || profile.name || '');
          if (profile.phone) setPhone((prev) => prev || profile.phone || '');
          if (profile.email) setEmail((prev) => prev || profile.email);
        } catch {
          // Profile fetch optional
        }

        // If user just signed in to pay for a guest order, claim it now
        if (restored && restored.order.userId === null && restored.claimToken) {
          try {
            const claimed = await claimMyOrder(token, restored.order.id, restored.claimToken);
            if (!active) return;
            const nextSaved = { order: claimed, claimToken: restored.claimToken };
            setPlacedOrder(nextSaved);
            window.sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(nextSaved));
          } catch {
            // Ignore claim failure; pay route will report if unowned
          }
        }
      }
    }

    init();
    return () => {
      active = false;
    };
  }, []);

  const totals = getCartTotals(items);
  const hasDeliveryItem = items.some((i) => i.deliveryMode === 'delivery');

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg('Your cart is empty. Add a configured print product first.');
      return;
    }

    const cleanName = name.trim();
    const cleanPhone = normalizePhoneInput(phone);
    const cleanEmail = email.trim();
    const digits = cleanPhone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (digits.length < 7 || digits.length > 15) {
      setErrorMsg('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (hasDeliveryItem && deliveryAddress.trim().length < 5) {
      setErrorMsg('Please enter your doorstep delivery address.');
      return;
    }

    setPlacing(true);
    try {
      const result = await checkoutOrder({
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        ...(hasDeliveryItem ? { deliveryAddress: deliveryAddress.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        items: items.map((item) => ({
          productId: item.productId,
          title: item.title,
          serviceName: item.serviceName,
          finish: item.finish,
          quantityLabel: item.quantityLabel,
          quantityNumber: item.quantityNumber,
          printing: item.printing,
          spotUv: item.spotUv,
          foil: item.foil,
          cutting: item.cutting,
          designMode: item.designMode,
          deliveryMode: item.deliveryMode,
          estimatedSubtotalInr: item.estimatedSubtotalInr,
          artworkFileId: item.artworkFileId,
          artworkFilename: item.artworkFilename,
          artworkNotes: item.artworkNotes,
        })),
      });

      const saved: SavedPlacedOrder = {
        order: result.order,
        claimToken: result.claimToken,
      };
      setPlacedOrder(saved);
      window.sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(saved));
      clearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to place your order right now. Please try again.',
      );
    } finally {
      setPlacing(false);
    }
  };

  const handlePayNow = async () => {
    if (!placedOrder || !isAuthenticated) return;
    setErrorMsg(null);
    setPaymentMessage(null);
    setPaying(true);

    try {
      const token = await getAccessToken();
      if (!token) {
        setErrorMsg('Please sign in to complete online payment.');
        return;
      }

      const init = await createOrderPayment(token, placedOrder.order.id);
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setErrorMsg('Unable to load Razorpay Checkout. Please check your connection.');
        return;
      }

      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
        }
      ).Razorpay;

      const rzp = new RazorpayCtor({
        key: init.keyId,
        amount: init.amountPaise,
        currency: init.currency,
        name: 'Shree Computers & Printers',
        description: `Print Order ${init.orderNumber}`,
        order_id: init.razorpayOrderId,
        prefill: {
          name: userName || name || undefined,
          email: userEmail || email || undefined,
          contact: phone || undefined,
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const updated = await verifyOrderPayment(token, placedOrder.order.id, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            if (updated) {
              const nextSaved = { order: updated, claimToken: placedOrder.claimToken };
              setPlacedOrder(nextSaved);
              window.sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(nextSaved));
            }
            setPaymentMessage('Payment confirmed! Your print job is now moving into production.');
          } catch (verifyErr) {
            setErrorMsg(
              verifyErr instanceof Error ? verifyErr.message : 'Payment verification failed.',
            );
          }
        },
      });
      rzp.open();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to initiate payment right now.',
      );
    } finally {
      setPaying(false);
    }
  };

  if (placedOrder) {
    const ord = placedOrder.order;
    const totalInr = (ord.quoteAmountInr ?? 0) + (ord.gstAmountInr ?? 0);
    const isPaid = ord.status === 'paid' || ord.status === 'in_production' || ord.status === 'dispatched';

    return (
      <div data-testid="order-placed-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 border border-ink bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold m-0">
                [ ORDER PLACED SUCCESSFULLY ]
              </p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-ink mt-1 mb-0">
                Order #{ord.orderNumber}
              </h2>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider px-3 py-1 bg-ink text-ivory font-bold">
              {ord.status.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="bg-ivory border border-rule p-4 space-y-2">
            <div className="text-sm font-bold text-ink">{ord.title}</div>
            <div className="font-mono text-xs text-muted">
              {ord.quantity ? `Total Qty: ${ord.quantity.toLocaleString()} · ` : ''}
              {ord.adminNotes ?? 'Jaipur Studio'}
            </div>
          </div>

          {paymentMessage && (
            <div className="border border-emerald-600/40 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
              ✓ {paymentMessage}
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="border border-orange bg-orange/10 p-4 text-xs font-semibold text-ink">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <a href="/services/visiting-cards/" className="pill-btn">
              <span>+ Order Another Product</span>
            </a>
            {isAuthenticated && (
              <a href="/account/" className="pill-btn pill-btn--dark">
                <span>View in My Account →</span>
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 border border-ink bg-ivory p-6 sm:p-8 space-y-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold m-0">
              [ STEP 2 · PAYMENT ]
            </p>
            <h3 className="text-xl font-black text-ink mt-1 mb-0">
              {isPaid ? 'Payment Completed' : 'Complete Your Payment'}
            </h3>
          </div>

          <div className="border-t border-b border-rule py-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted">
              <span>Print Subtotal</span>
              <span className="font-mono text-ink">₹{(ord.quoteAmountInr ?? 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>GST (18%)</span>
              <span className="font-mono text-ink">₹{(ord.gstAmountInr ?? 0).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between font-black text-lg text-ink pt-2 border-t border-rule">
              <span>Total Payable</span>
              <span>₹{totalInr.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {isPaid ? (
            <div className="border border-emerald-600/40 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
              ✓ Paid online. Your order is confirmed for production.
            </div>
          ) : isAuthenticated ? (
            <div className="space-y-3" data-testid="payment-authenticated-box">
              <p className="text-xs text-[#4f4d47] leading-relaxed m-0">
                You are signed in. Proceed with secure Razorpay checkout (UPI, Cards, NetBanking) to move your order directly into press production.
              </p>
              <button
                type="button"
                data-testid="pay-now-btn"
                disabled={paying}
                onClick={handlePayNow}
                className="w-full pill-btn pill-btn--orange cursor-pointer justify-center"
              >
                <span>{paying ? 'Opening Razorpay…' : `Pay ₹${totalInr.toLocaleString('en-IN')} Now →`}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 border border-orange/40 bg-white p-4" data-testid="payment-signin-gate">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-orange font-bold">
                [ SIGN IN REQUIRED FOR ONLINE PAYMENT ]
              </div>
              <p className="text-xs text-[#4f4d47] leading-relaxed m-0">
                Your order <strong>#{ord.orderNumber}</strong> is already placed! Sign in to your Shree account to pay online via Razorpay and track live production status.
              </p>
              <button
                type="button"
                data-testid="payment-signin-btn"
                onClick={() => loginWithRedirect({ returnTo: `/cart/?orderId=${ord.id}` })}
                className="w-full pill-btn pill-btn--dark cursor-pointer justify-center"
              >
                <span>Sign In to Pay Online →</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div data-testid="empty-cart-panel" className="border border-rule bg-white p-10 sm:p-14 text-center space-y-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange font-bold m-0">
          [ YOUR PRINT CART IS EMPTY ]
        </p>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-ink m-0">
          Configure a custom print product to get started.
        </h2>
        <p className="text-sm text-muted max-w-lg mx-auto">
          Choose your paper stock, finish, quantity, and upload artwork (when signed in) or share later — then add to cart and place your order.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a href="/services/visiting-cards/" className="pill-btn pill-btn--orange">
            <span>Configure Visiting Cards →</span>
          </a>
          <a href="/services/" className="pill-btn pill-btn--dark">
            <span>Browse All Services</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Cart Items */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-ink">
            Cart Items ({items.length})
          </span>
          <button
            type="button"
            onClick={() => clearCart()}
            className="font-mono text-[10px] uppercase tracking-wider text-muted hover:text-orange cursor-pointer bg-transparent border-0 p-0"
          >
            Clear Cart
          </button>
        </div>

        {items.map((item) => (
          <div
            key={item.cartItemId}
            data-testid="cart-item-card"
            className="border border-rule bg-white p-4 sm:p-5 flex flex-col sm:flex-row gap-4 justify-between"
          >
            <div className="flex gap-4">
              <img
                src={item.image}
                alt={item.title}
                className="w-20 h-20 object-cover border border-rule bg-ivory flex-shrink-0"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-ink text-ivory font-bold">
                    {item.finish}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-orange font-bold">
                    {item.weightBadge}
                  </span>
                </div>
                <h3 className="text-base font-black text-ink m-0">{item.title}</h3>
                <p className="text-xs text-[#4f4d47] m-0">
                  {item.quantityLabel} · {item.printing} · {item.cutting}
                </p>
                <p className="font-mono text-[10px] text-muted uppercase tracking-wider m-0">
                  UV: {item.spotUv} · Foil: {item.foil} ·{' '}
                  {item.deliveryMode === 'delivery' ? 'Doorstep Delivery' : 'Self Pickup'}
                </p>
                {item.artworkFilename ? (
                  <p className="font-mono text-[10px] text-emerald-800 m-0">
                    ✓ Document attached: {item.artworkFilename}
                  </p>
                ) : (
                  <p className="font-mono text-[10px] text-muted m-0">
                    Design: {item.designMode === 'designer' ? 'Hire Shree Designer' : 'Share artwork later / after order'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 flex-shrink-0">
              <div className="text-lg font-black text-ink">
                ₹{item.estimatedSubtotalInr.toLocaleString('en-IN')}
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(item.cartItemId)}
                className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-rule text-muted hover:border-orange hover:text-orange cursor-pointer bg-white"
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        <div className="pt-2">
          <a
            href="/services/"
            className="font-mono text-xs uppercase tracking-wider font-bold text-ink hover:text-orange transition-colors"
          >
            ← Continue Adding Print Products
          </a>
        </div>
      </div>

      {/* Right: Place Order Form (Works Guest or Signed-In) */}
      <form
        onSubmit={handlePlaceOrder}
        className="lg:col-span-5 border border-ink bg-white p-6 sm:p-8 space-y-5"
        noValidate
      >
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-orange font-bold m-0">
            [ STEP 1 · PLACE ORDER {isAuthenticated ? '(SIGNED IN)' : '(GUEST OR ACCOUNT)'} ]
          </p>
          <h2 className="text-xl font-black text-ink mt-1 mb-0">Order &amp; Delivery Details</h2>
        </div>

        <div className="bg-ivory border border-rule p-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal ({items.length} item{items.length > 1 ? 's' : ''})</span>
            <span className="font-mono text-ink">₹{totals.subtotalInr.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Estimated GST (18%)</span>
            <span className="font-mono text-ink">₹{totals.gstInr.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between font-black text-lg text-ink pt-2 border-t border-rule">
            <span>Total Estimate</span>
            <span>₹{totals.totalInr.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="border border-orange bg-orange/10 p-3 text-xs font-semibold text-ink">
            {errorMsg}
          </div>
        )}

        <div className="space-y-3">
          <div className="form-field">
            <label htmlFor="cart-name">Full Name *</label>
            <input
              id="cart-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="cart-phone">Phone / WhatsApp *</label>
            <input
              id="cart-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="cart-email">Email *</label>
            <input
              id="cart-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          {hasDeliveryItem && (
            <div className="form-field">
              <label htmlFor="cart-address">Delivery Address *</label>
              <textarea
                id="cart-address"
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Street, Area, City, PIN Code"
                required
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="cart-notes">Order Notes (Optional)</label>
            <input
              id="cart-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="GSTIN, urgent deadline, or special packing instructions"
            />
          </div>
        </div>

        <button
          type="submit"
          data-testid="checkout-place-order-btn"
          disabled={placing}
          className="w-full pill-btn pill-btn--orange cursor-pointer justify-center"
        >
          <span>{placing ? 'Placing Order…' : 'Place Order →'}</span>
        </button>

        <p className="font-mono text-[10px] text-muted uppercase tracking-wider text-center m-0">
          {isAuthenticated
            ? 'After placing order, you can pay online immediately via Razorpay.'
            : 'No login needed to place an order. Online payment after order requires sign-in.'}
        </p>
      </form>
    </div>
  );
}
