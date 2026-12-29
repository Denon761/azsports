// Email template utilities for AZ Sports

const formatPrice = (price, currency) => {
  const symbol = currency?.symbol || 'Rs';
  return `${symbol} ${Number(price || 0).toLocaleString()}`;
};

// Customers type these values, so never put them into HTML unescaped
export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const generateOrderConfirmationEmail = (orderDetails) => {
  const { 
    customerName, 
    customerEmail, 
    orderNumber, 
    orderDate, 
    items, 
    subtotal, 
    standTotal, 
    total, 
    shippingAddress,
    currency = { symbol: 'Rs', code: 'PKR' }
  } = orderDetails;

  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #333;">
        <strong style="color: #fff;">${escapeHtml(item.name)}</strong>
        ${item.tag ? `<br><span style="color: #f59e0b; font-size: 12px;">${escapeHtml(item.tag)}</span>` : ''}
        ${item.addStand ? '<br><span style="color: #888; font-size: 11px;">+ Foldable Stand</span>' : ''}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #333; text-align: center; color: #fff;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #333; text-align: right; color: #fff;">${formatPrice(item.price, currency)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #333; text-align: right; color: #fff;">${formatPrice(item.price * item.quantity, currency)}</td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation - AZ Sports</title>
</head>
<body style="margin: 0; padding: 0; background-color: #000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #18181b; border-radius: 12px; overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #fff; font-size: 28px; font-weight: 900;">AZ Sports</h1>
              <p style="margin: 5px 0 0; color: #fff; font-size: 14px;">Since 1940</p>
            </td>
          </tr>
          
          <!-- Order Confirmation -->
          <tr>
            <td style="padding: 30px;">
              <h2 style="margin: 0 0 10px; color: #fff; font-size: 24px; font-weight: 700;">Order Confirmed!</h2>
              <p style="margin: 0 0 20px; color: #a1a1aa; font-size: 14px;">Thank you for your order, ${escapeHtml(customerName)}!</p>
              
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #27272a; border-radius: 8px; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 15px;">
                    <p style="margin: 0; color: #f59e0b; font-size: 12px; font-weight: 600; text-transform: uppercase;">Order Number</p>
                    <p style="margin: 5px 0 0; color: #fff; font-size: 18px; font-weight: 700;">${orderNumber}</p>
                  </td>
                  <td style="padding: 15px; border-left: 1px solid #3f3f46;">
                    <p style="margin: 0; color: #f59e0b; font-size: 12px; font-weight: 600; text-transform: uppercase;">Order Date</p>
                    <p style="margin: 5px 0 0; color: #fff; font-size: 14px;">${orderDate}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Order Items -->
          <tr>
            <td style="padding: 0 30px;">
              <h3 style="margin: 0 0 15px; color: #fff; font-size: 16px; font-weight: 600;">Order Details</h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #27272a; border-radius: 8px; overflow: hidden;">
                <thead>
                  <tr>
                    <th style="padding: 12px; background-color: #3f3f46; color: #a1a1aa; font-size: 12px; text-transform: uppercase; text-align: left;">Product</th>
                    <th style="padding: 12px; background-color: #3f3f46; color: #a1a1aa; font-size: 12px; text-transform: uppercase; text-align: center;">Qty</th>
                    <th style="padding: 12px; background-color: #3f3f46; color: #a1a1aa; font-size: 12px; text-transform: uppercase; text-align: right;">Price</th>
                    <th style="padding: 12px; background-color: #3f3f46; color: #a1a1aa; font-size: 12px; text-transform: uppercase; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
            </td>
          </tr>
          
          <!-- Order Summary -->
          <tr>
            <td style="padding: 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #27272a; border-radius: 8px;">
                 <tr>
                   <td style="padding: 15px; color: #a1a1aa; font-size: 14px;">Subtotal</td>
                   <td style="padding: 15px; text-align: right; color: #fff; font-size: 14px;">${formatPrice(subtotal, currency)}</td>
                 </tr>
                 ${standTotal > 0 ? `
                 <tr>
                   <td style="padding: 15px; color: #a1a1aa; font-size: 14px;">Stands</td>
                   <td style="padding: 15px; text-align: right; color: #fff; font-size: 14px;">${formatPrice(standTotal, currency)}</td>
                 </tr>
                 ` : ''}
                 <tr>
                   <td style="padding: 15px; border-top: 1px solid #3f3f46; color: #fff; font-size: 16px; font-weight: 700;">Total</td>
                   <td style="padding: 15px; border-top: 1px solid #3f3f46; text-align: right; color: #f59e0b; font-size: 20px; font-weight: 700;">${formatPrice(total, currency)}</td>
                 </tr>
              </table>
            </td>
          </tr>
          
          <!-- Shipping Address -->
          ${shippingAddress ? `
          <tr>
            <td style="padding: 0 30px 30px;">
              <h3 style="margin: 0 0 15px; color: #fff; font-size: 16px; font-weight: 600;">Shipping Address</h3>
              <div style="background-color: #27272a; border-radius: 8px; padding: 15px;">
                <p style="margin: 0; color: #fff; font-size: 14px; font-weight: 600;">${escapeHtml(shippingAddress.name)}</p>
                <p style="margin: 5px 0 0; color: #a1a1aa; font-size: 14px;">${escapeHtml(shippingAddress.address)}</p>
                <p style="margin: 0; color: #a1a1aa; font-size: 14px;">${escapeHtml(shippingAddress.city)}, ${escapeHtml(shippingAddress.postalCode)}</p>
                <p style="margin: 0; color: #a1a1aa; font-size: 14px;">${escapeHtml(shippingAddress.country)}</p>
                <p style="margin: 10px 0 0; color: #f59e0b; font-size: 14px;">📞 ${escapeHtml(shippingAddress.phone)}</p>
              </div>
            </td>
          </tr>
          ` : ''}
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #27272a; padding: 30px; text-align: center;">
              <p style="margin: 0 0 10px; color: #a1a1aa; font-size: 12px;">
                Questions? Reply to this email or contact us at info@azsports.pk
              </p>
              <p style="margin: 0; color: #71717a; font-size: 11px;">
                AZ Sports | Sialkot, Pakistan | Since 1940
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};

export const generateOrderReceivedEmail = (orderDetails) => {
  const {
    customerName,
    customerEmail,
    orderNumber,
    orderDate,
    items,
    subtotal,
    standTotal = 0,
    total,
    shippingAddress = {},
    paymentMethod = 'Cash on Delivery (COD)',
    currency = { symbol: 'Rs', code: 'PKR' },
  } = orderDetails;

  const phone = shippingAddress.phone || '';
  const fullAddress = [
    shippingAddress.address,
    shippingAddress.city,
    shippingAddress.postalCode,
    shippingAddress.country,
  ].filter(Boolean).map(escapeHtml).join(', ');

  const label = 'margin: 0; color: #f59e0b; font-size: 11px; font-weight: 700; letter-spacing: 1px;';
  const value = 'margin: 4px 0 0; color: #fff; font-size: 15px;';

  const itemRows = items.map(item => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #3f3f46; color: #fff; font-size: 14px;">${escapeHtml(item.name)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #3f3f46; text-align: center; color: #fff; font-size: 14px;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #3f3f46; text-align: right; color: #a1a1aa; font-size: 14px;">${formatPrice(item.price, currency)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #3f3f46; text-align: right; color: #fff; font-size: 14px;">${formatPrice(item.price * item.quantity, currency)}</td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Order Received - AZ Sports</title>
</head>
<body style="margin: 0; padding: 0; background-color: #000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000; padding: 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #18181b; border-radius: 12px; overflow: hidden; max-width: 100%;">
          <tr>
            <td style="background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); padding: 30px; text-align: center;">
              <h1 style="margin: 0; color: #fff; font-size: 28px; font-weight: 900;">AZ Sports</h1>
              <p style="margin: 5px 0 0; color: #fff; font-size: 14px;">New Order Received!</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 30px 30px 10px;">
              <h2 style="margin: 0 0 6px; color: #fff; font-size: 22px; font-weight: 700;">Order #${escapeHtml(orderNumber)}</h2>
              <p style="margin: 0; color: #a1a1aa; font-size: 13px;">${escapeHtml(orderDate)} &middot; ${escapeHtml(paymentMethod)}</p>
            </td>
          </tr>

          <!-- Customer details -->
          <tr>
            <td style="padding: 20px 30px 0;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #27272a; border-radius: 8px;">
                <tr>
                  <td colspan="2" style="padding: 15px 15px 5px;">
                    <p style="${label}">CUSTOMER DETAILS</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 15px;" width="50%">
                    <p style="${label}">NAME</p>
                    <p style="${value}">${escapeHtml(customerName)}</p>
                  </td>
                  <td style="padding: 8px 15px;" width="50%">
                    <p style="${label}">PHONE</p>
                    <p style="${value}">${phone ? `<a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ''))}" style="color: #fff; text-decoration: none;">${escapeHtml(phone)}</a>` : '<span style="color: #ef4444;">Not provided</span>'}</p>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding: 8px 15px 15px;">
                    <p style="${label}">EMAIL</p>
                    <p style="${value}"><a href="mailto:${escapeHtml(customerEmail)}" style="color: #fff; text-decoration: none;">${escapeHtml(customerEmail)}</a></p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Delivery address -->
          <tr>
            <td style="padding: 15px 30px 0;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #27272a; border-radius: 8px;">
                <tr>
                  <td style="padding: 15px;">
                    <p style="${label}">DELIVERY ADDRESS</p>
                    <p style="${value}">${escapeHtml(shippingAddress.name || customerName)}</p>
                    <p style="margin: 6px 0 0; color: #d4d4d8; font-size: 14px; line-height: 1.5;">${escapeHtml(shippingAddress.address)}</p>
                    <p style="margin: 0; color: #d4d4d8; font-size: 14px;">${escapeHtml(shippingAddress.city)}${shippingAddress.postalCode ? `, ${escapeHtml(shippingAddress.postalCode)}` : ''}</p>
                    <p style="margin: 0; color: #d4d4d8; font-size: 14px;">${escapeHtml(shippingAddress.country)}</p>
                    <p style="margin: 10px 0 0; color: #71717a; font-size: 12px;">One line (copy &amp; paste): ${fullAddress}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items -->
          <tr>
            <td style="padding: 20px 30px 0;">
              <p style="${label} margin-bottom: 8px;">ORDER ITEMS</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #27272a; border-radius: 8px;">
                <tr>
                  <th style="padding: 10px 12px; text-align: left; color: #a1a1aa; font-size: 11px; font-weight: 600;">ITEM</th>
                  <th style="padding: 10px 12px; text-align: center; color: #a1a1aa; font-size: 11px; font-weight: 600;">QTY</th>
                  <th style="padding: 10px 12px; text-align: right; color: #a1a1aa; font-size: 11px; font-weight: 600;">PRICE</th>
                  <th style="padding: 10px 12px; text-align: right; color: #a1a1aa; font-size: 11px; font-weight: 600;">TOTAL</th>
                </tr>
                ${itemRows}
                <tr>
                  <td colspan="3" style="padding: 12px; text-align: right; color: #a1a1aa; font-size: 14px;">Subtotal</td>
                  <td style="padding: 12px; text-align: right; color: #fff; font-size: 14px;">${formatPrice(subtotal ?? total, currency)}</td>
                </tr>
                ${standTotal > 0 ? `
                <tr>
                  <td colspan="3" style="padding: 0 12px 12px; text-align: right; color: #a1a1aa; font-size: 14px;">Stands</td>
                  <td style="padding: 0 12px 12px; text-align: right; color: #fff; font-size: 14px;">${formatPrice(standTotal, currency)}</td>
                </tr>` : ''}
                <tr>
                  <td colspan="3" style="padding: 12px; border-top: 1px solid #3f3f46; text-align: right; color: #fff; font-size: 15px; font-weight: 700;">Amount to collect (COD)</td>
                  <td style="padding: 12px; border-top: 1px solid #3f3f46; text-align: right; color: #f59e0b; font-size: 18px; font-weight: 700;">${formatPrice(total, currency)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 30px 30px;">
              <p style="margin: 0; color: #71717a; font-size: 12px;">Reply to this email to write to the customer directly.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
};
