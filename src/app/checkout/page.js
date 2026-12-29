"use client";

import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from '../store/cartSlice';
import Link from 'next/link';
import {
  ArrowLeft, CheckCircle, Truck,
  CreditCard, Lock, ShoppingBag, Package, Zap
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const { formatCurrency, getLocalizedPrice, currency } = useCurrency();
  const cartItems = useSelector(state => state.cart.items);
  const totalPrice = useSelector(state => state.cart.totalPrice);
  
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [placedTotal, setPlacedTotal] = useState(0);
  const [formErrors, setFormErrors] = useState({});
  const [customerEmailSent, setCustomerEmailSent] = useState(true);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postcode: '',
    country: 'Pakistan',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const validateForm = () => {
    const errors = {};
    const clean = (value) => value.trim();

    if (clean(formData.firstName).length < 2) errors.firstName = 'Enter your first name';
    if (clean(formData.lastName).length < 1) errors.lastName = 'Enter your last name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(formData.email))) errors.email = 'Enter a valid email address';

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (!/^[+\d][\d\s()-]*$/.test(clean(formData.phone)) || phoneDigits.length < 10 || phoneDigits.length > 15) {
      errors.phone = 'Enter a valid phone number with at least 10 digits, e.g. 0300 1234567';
    }

    if (clean(formData.address).length < 8) errors.address = 'Enter your full street address (house, street, area)';
    if (clean(formData.city).length < 2) errors.city = 'Enter your city';
    if (!/^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/.test(clean(formData.postcode))) errors.postcode = 'Enter a valid postal code';

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      // Bring the first problem into view so the customer can fix it
      const firstField = document.querySelector(`#checkout-form [name="${Object.keys(errors)[0]}"]`);
      firstField?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstField?.focus();
      return;
    }

    // Set loading state
    setIsLoading(true);

    try {
      const firstName = formData.firstName.trim();
      const lastName = formData.lastName.trim();
      const phone = formData.phone.trim();
      const fullName = `${firstName} ${lastName}`;

      // Prepare complete order data
      const orderData = {
        customerName: fullName,
        customerEmail: formData.email.trim(),
        phone,
        shippingAddress: {
          name: fullName,
          phone,
          address: formData.address.trim(),
          city: formData.city.trim(),
          postalCode: formData.postcode.trim(),
          country: formData.country,
        },
        items: cartItems.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        subtotal: totalPrice,
        total: totalPrice,
        paymentMethod: 'Cash on Delivery (COD)',
        currency: currency, // Include currency info
      };

      // Send order to API
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      // The server may return a non-JSON error page, so don't let parsing crash the handler
      const result = await response.json().catch(() => ({}));

      if (result.success) {
        // Set order number from response
        setOrderNumber(result.orderNumber);
        // The cart is cleared below, so keep the total for the confirmation screen
        setPlacedTotal(totalPrice);
        setCustomerEmailSent(result.customerEmailSent !== false);
        
        // Place order
        setOrderPlaced(true);
        dispatch(clearCart());
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        alert('We could not place your order. Please try again, or contact us at info@azsports.pk.');
      }
    } catch (error) {
      // Don't show a fake success: the order email is our only record of the order.
      console.error('Order error:', error);
      alert('We could not place your order. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── EMPTY CART STATE ──
  const renderSubmitButton = (visibilityClass) => (
    <button
      type="submit"
      form="checkout-form"
      disabled={isLoading}
      className={`${visibilityClass} w-full items-center justify-center gap-3 bg-gradient-to-r from-[#241b14] to-[#3d2e22] text-white py-5 rounded-lg font-bold text-sm transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed`}
    >
      {isLoading ? (
        <>
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <Lock className="w-5 h-5" />
          Place Order (COD)
        </>
      )}
    </button>
  );

  if (cartItems.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans px-4">
        <div className="bg-white border border-slate-200 rounded-lg p-12 md:p-16 text-center max-w-xl w-full">
          <div className="w-24 h-24 bg-orange-50 text-orange-500 rounded-lg flex items-center justify-center mx-auto mb-8">
            <ShoppingBag className="w-10 h-10" strokeWidth={2.5} />
          </div>
          <h2 className="text-base md:text-base font-black text-slate-900 mb-4 tracking-tight">No items to checkout</h2>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto leading-relaxed">Your cart is currently empty. Add some premium carrom boards to your cart before proceeding!</p>
          <Link href="/shop" className="inline-flex items-center justify-center w-full sm:w-auto bg-slate-900 text-white px-8 py-4 rounded-lg font-bold hover:bg-slate-800 transition-all duration-300 transform hover:-translate-y-0.5">
            <ArrowLeft className="w-5 h-5 mr-2" /> Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // ── SUCCESS STATE ──
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 font-sans relative overflow-hidden pb-20">
        
        {/* Ambient glow behind success card */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="bg-white border border-slate-200 rounded-lg p-8 md:p-14 text-center max-w-lg w-full relative z-10 mt-12">
          
          <div className="flex justify-center mb-8 relative">
            <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl scale-150 animate-pulse-subtle"></div>
            <CheckCircle className="w-20 h-20 text-green-500 relative z-10" strokeWidth={2} />
          </div>
          
          <h2 className="text-base md:text-lg font-black text-slate-900 mb-4 tracking-tight font-heading">Order Confirmed!</h2>
          
          <p className="text-slate-500 mb-6 leading-relaxed">
            Thank you for your purchase. Your premium carrom gear is being prepared and will be shipped shortly.
          </p>

          {orderNumber && (
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-4 mb-8">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Order Number</p>
              <p className="text-sm font-black text-slate-800">{orderNumber}</p>
            </div>
          )}
          
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-5 mb-8">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Order Total (Pay on Delivery)</p>
              <p className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-[#241b14] to-[#3d2e22]">
                {formatCurrency(placedTotal)}
              </p>
            </div>

          {customerEmailSent ? (
            <p className="text-xs text-slate-500 mb-8 px-4">
              A confirmation email has been sent to <br/>
              <strong className="text-slate-800">{formData.email}</strong>
            </p>
          ) : (
            <p className="text-xs text-slate-500 mb-8 px-4">
              We have received your order, but could not email a confirmation to <strong className="text-slate-800">{formData.email}</strong>. Please keep your order number and contact us at info@azsports.pk if you have questions.
            </p>
          )}

          <Link href="/" className="flex items-center justify-center w-full bg-slate-900 text-white py-4 md:py-5 rounded-lg font-bold text-sm hover:bg-slate-800 transition-all duration-300 transform hover:-translate-y-0.5">
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  const finalTotal = totalPrice;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // ── MAIN CHECKOUT PAGE ──
  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      
      {/* Top Navigation Bar */}
      <section className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <Link href="/cart" className="group flex items-center gap-2 text-slate-500 hover:text-orange-600 transition-colors w-fit font-semibold text-xs">
            <div className="bg-slate-100 p-1.5 rounded-md group-hover:bg-orange-100 transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </div>
            Back to Cart
          </Link>
        </div>
      </section>

      {/* Page Header */}
      <section className="pt-10 pb-6 max-w-7xl mx-auto px-4 sm:px-6">
        <h1 className="text-base md:text-lg font-black text-slate-900 tracking-tight font-heading">Secure Checkout</h1>
        <p className="text-slate-500 mt-2 font-medium">Complete your order details below</p>
      </section>

      {/* Checkout Content */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-4">
            
            {/* Left Column: Form Forms */}
            <div className="lg:col-span-7 xl:col-span-8">
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
                
                {Object.values(formErrors).some(Boolean) && (
                  <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">
                    <p className="font-bold mb-1">Please fix the following before placing your order:</p>
                    <ul className="list-disc list-inside space-y-0.5">
                      {Object.values(formErrors).filter(Boolean).map((message) => (
                        <li key={message}>{message}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 1. Shipping Information */}
                <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8">
                  <h2 className="text-sm md:text-base font-black text-slate-900 mb-6 flex items-center gap-3">
                    <div className="bg-orange-50 text-orange-500 p-2 rounded-md">
                      <Truck className="w-6 h-6" />
                    </div>
                    Shipping Information
                  </h2>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="firstName"
                      aria-invalid={!!formErrors.firstName}
                        placeholder="First Name *"
                        value={formData.firstName}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                        required
                      />
                      <input
                        type="text"
                        name="lastName"
                      aria-invalid={!!formErrors.lastName}
                        placeholder="Last Name *"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                        required
                      />
                    </div>

                    <input
                      type="email"
                      name="email"
                      aria-invalid={!!formErrors.email}
                      placeholder="Email Address *"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                      required
                    />

                    <input
                      type="tel"
                      name="phone"
                      aria-invalid={!!formErrors.phone}
                      autoComplete="tel"
                      required
                      placeholder="Phone Number * (e.g. 0300 1234567)"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                    />

                    <input
                      type="text"
                      name="address"
                      aria-invalid={!!formErrors.address}
                      placeholder="Street Address *"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                      required
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        name="city"
                      aria-invalid={!!formErrors.city}
                        autoComplete="address-level2"
                        required
                        placeholder="City *"
                        value={formData.city}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                      />
                      <input
                        type="text"
                        name="postcode"
                      aria-invalid={!!formErrors.postcode}
                        placeholder="Postal Code *"
                        value={formData.postcode}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                        required
                      />
                    </div>

                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-slate-900 appearance-none"
                    >
                      <option>Pakistan</option>
                      <option>United Kingdom</option>
                      <option>United States</option>
                      <option>Canada</option>
                      <option>Australia</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                {/* 2. Cash on Delivery (COD) */}
                <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8">
                   
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <h2 className="text-sm md:text-base font-black text-slate-900 flex items-center gap-3">
                      <div className="bg-orange-50 text-orange-500 p-2 rounded-md">
                        <CreditCard className="w-6 h-6" />
                      </div>
                      Payment Method
                    </h2>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-5">
                    <div className="flex items-center gap-3">
                      <div className="bg-green-100 p-2 rounded-md">
                        <Package className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-green-800">Cash on Delivery (COD)</p>
                        <p className="text-xs text-green-600">Pay when you receive your order</p>
                      </div>
                    </div>
                  </div>

                  {/* Security Badge */}
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-6 pt-6 border-t border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <Lock className="w-4 h-4 text-green-500" />
                    Secure Order Processing
                  </div>
                </div>

                {/* Submit Button (desktop: after the form, mobile: after the order summary) */}
                {renderSubmitButton('hidden lg:flex')}
              </form>
            </div>

            {/* Right Column: Order Summary (Sticky) */}
            <div className="lg:col-span-5 xl:col-span-4 mt-8 lg:mt-0">
              <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8">
                
                <h2 className="text-sm md:text-base font-black text-slate-900 mb-6 tracking-tight">Order Summary</h2>

                {/* Items List */}
                <div className="space-y-4 mb-6 pb-6 border-b border-slate-100 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
                  {cartItems.map((item) => (
                    <div key={`${item.id}-${item.addStand}`} className="flex gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                      
                      {/* Thumbnail */}
                      <div className="w-16 h-16 bg-white rounded-md border border-slate-200 p-1 shrink-0 flex items-center justify-center">
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-full h-full object-cover rounded-md"
                        />
                      </div>
                      
                      {/* Details */}
                      <div className="flex-1 py-1">
                        <p className="text-xs font-bold text-slate-900 leading-tight">{item.name}</p>
                        <p className="text-xs text-slate-500 mt-1">Qty: {item.quantity}</p>
                      </div>
                      
                       {/* Line Price */}
                       <div className="py-1 text-right">
                         <p className="text-xs font-bold text-slate-900">
                           {formatCurrency(item.price * item.quantity)}
                         </p>
                       </div>
                    </div>
                  ))}
                </div>


                 {/* Totals Breakdown */}
                 <div className="space-y-3 mb-6">
                   <div className="flex justify-between text-slate-500 text-xs font-medium">
                     <span>Subtotal ({totalItems} items)</span>
                     <span className="text-slate-900 font-bold">{formatCurrency(totalPrice)}</span>
                   </div>
                 </div>

                 {/* Grand Total */}
                 <div className="border-t border-slate-100 pt-6">
                   <div className="flex items-end justify-between">
                     <span className="text-sm font-bold text-slate-900">Total</span>
                     <span className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-[#241b14] to-[#3d2e22] tracking-tight">
                       {formatCurrency(finalTotal)}
                     </span>
                   </div>
                 </div>

              </div>

              {/* Mobile: Place Order after the order summary */}
              <div className="mt-6 lg:hidden">
                {renderSubmitButton('flex')}
              </div>
            </div>
            
          </div>
        </div>
      </section>
      
      {/* Global styles for custom scrollbar applied inside React */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f8fafc; 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0; 
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1; 
        }
      `}} />
    </div>
  );
};

export default CheckoutPage;
