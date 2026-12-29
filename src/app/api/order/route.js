import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { generateOrderConfirmationEmail, generateOrderReceivedEmail } from '../../lib/emailTemplates';

// Mail settings come from environment variables (.env.local locally, host settings in production).
// Hostinger SMTP: smtp.hostinger.com, port 587 (STARTTLS) or 465 (SSL).
const getMailConfig = () => {
  const { EMAIL_HOST, EMAIL_USER, EMAIL_PASS } = process.env;
  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS) {
    return null;
  }
  const port = parseInt(process.env.EMAIL_PORT || '587');
  return {
    transport: {
      host: EMAIL_HOST,
      port,
      secure: port === 465,
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    },
    // Hostinger only accepts a sender that belongs to the mailbox we log in with,
    // so always send from EMAIL_USER and keep EMAIL_FROM's address as the reply-to.
    from: `AZ Sports <${EMAIL_USER}>`,
    replyTo: process.env.EMAIL_FROM || EMAIL_USER,
    adminEmail: process.env.ADMIN_EMAIL || EMAIL_USER,
  };
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { orderNumber, currency = { symbol: 'Rs', code: 'PKR' } } = body;

    // Re-check everything on the server: the browser checks can be bypassed.
    const text = (value, max) => String(value ?? '').trim().slice(0, max);
    const customerName = text(body.customerName, 100);
    const customerEmail = text(body.customerEmail, 254);
    const shippingAddress = {
      name: text(body.shippingAddress?.name, 100) || customerName,
      phone: text(body.shippingAddress?.phone || body.phone, 30),
      address: text(body.shippingAddress?.address, 200),
      city: text(body.shippingAddress?.city, 80),
      postalCode: text(body.shippingAddress?.postalCode || body.shippingAddress?.postcode, 12),
      country: text(body.shippingAddress?.country, 60),
    };

    const phoneDigits = shippingAddress.phone.replace(/\D/g, '');
    const problems = [];
    if (customerName.length < 2) problems.push('name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customerEmail)) problems.push('email');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) problems.push('phone');
    if (shippingAddress.address.length < 8) problems.push('address');
    if (shippingAddress.city.length < 2) problems.push('city');
    if (shippingAddress.postalCode.length < 3) problems.push('postal code');
    if (!shippingAddress.country) problems.push('country');

    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
    const items = rawItems.map((item) => ({
      name: text(item?.name, 120),
      price: Number(item?.price),
      quantity: Number(item?.quantity),
    }));
    const itemsValid =
      items.length > 0 &&
      items.every((i) => i.name && Number.isFinite(i.price) && i.price >= 0 && Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= 100);
    if (!itemsValid) problems.push('items');

    if (problems.length > 0) {
      return NextResponse.json(
        { error: 'Missing or invalid order details', fields: problems },
        { status: 400 }
      );
    }

    // Totals come from the items so the emails always add up
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const subtotal = total;
    const standTotal = 0;
    const paymentMethod = 'Cash on Delivery (COD)';

    const orderDate = new Date().toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const orderNum = /^AZS-\d{6,}$/.test(String(orderNumber || '')) ? orderNumber : `AZS-${Date.now()}`;

    // Generate email HTML
    const customerEmailHtml = generateOrderConfirmationEmail({
      customerName,
      customerEmail,
      orderNumber: orderNum,
      orderDate,
      items,
      subtotal,
      standTotal,
      total,
      shippingAddress,
      currency,
    });

    const adminEmailHtml = generateOrderReceivedEmail({
      customerName,
      customerEmail,
      orderNumber: orderNum,
      orderDate,
      items,
      subtotal,
      standTotal,
      total,
      shippingAddress,
      paymentMethod,
      currency,
    });

    const mail = getMailConfig();
    if (!mail) {
      console.error('Order email is not configured: set EMAIL_HOST, EMAIL_USER and EMAIL_PASS.');
      return NextResponse.json({ error: 'Email is not configured' }, { status: 500 });
    }

    const transporter = nodemailer.createTransport(mail.transport);

    // The admin email is the only record of the order, so it must succeed.
    await transporter.sendMail({
      from: mail.from,
      to: mail.adminEmail,
      replyTo: customerEmail,
      subject: `New Order #${orderNum} - ${customerName} (${shippingAddress.city}) - ${currency?.symbol || 'Rs'} ${total.toLocaleString()}`,
      html: adminEmailHtml,
    });

    // The customer confirmation is best effort (a mistyped address must not lose the order).
    let customerEmailSent = true;
    try {
      await transporter.sendMail({
        from: mail.from,
        to: customerEmail,
        replyTo: mail.replyTo,
        subject: `Order Confirmed #${orderNum} - AZ Sports`,
        html: customerEmailHtml,
      });
    } catch (customerError) {
      customerEmailSent = false;
      console.error('Customer confirmation email failed:', customerError.message);
    }

    return NextResponse.json(
      {
        success: true,
        message: customerEmailSent ? 'Order confirmation emails sent' : 'Order received, customer email failed',
        orderNumber: orderNum,
        customerEmailSent,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Email sending error:', error);
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    );
  }
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
