import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../utils/api';
import { formatCurrency } from '../utils/formatCurrency';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, cartTotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-loom-sand text-loom-navy">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-bold text-loom-navy">Your Cart is Empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Explore our powerloom cotton, twill, greige, and linen fabrics to start your order.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-loom-copper px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper-dark"
        >
          Browse Fabrics
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-3xl font-bold text-loom-navy sm:text-4xl">Shopping Cart</h1>
      <p className="mt-1 text-sm text-slate-600">
        Review your selected fabrics before quick guest checkout.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-loom-stone bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.name}
                  className="h-20 w-24 rounded-xl object-cover bg-loom-sand"
                />
                <div>
                  <Link
                    to={`/product/${item.productId}`}
                    className="font-serif text-xl font-bold text-loom-navy hover:text-loom-copper"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatCurrency(item.price)} <span className="text-xs">{item.unit}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-full border border-loom-stone">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="p-2 text-slate-600 hover:text-loom-navy"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-loom-navy">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="p-2 text-slate-600 hover:text-loom-navy"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="min-w-[80px] text-right font-bold text-loom-navy">
                  {formatCurrency(item.price * item.quantity)}
                </p>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="h-fit rounded-2xl border border-loom-stone bg-white p-6 shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-loom-navy">Order Summary</h2>
          <div className="mt-4 space-y-2 border-b border-loom-stone pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Selected Items</span>
              <span>{items.length}</span>
            </div>
            <div className="flex justify-between font-semibold text-loom-navy">
              <span>Subtotal</span>
              <span>{formatCurrency(cartTotal)}</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-lg font-bold text-loom-navy">
            <span>Total</span>
            <span>{formatCurrency(cartTotal)}</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            No account needed. Pay easily via PhonePe QR or Cash on Delivery at checkout.
          </p>

          <Link
            to="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-loom-copper px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-loom-copper-dark"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
