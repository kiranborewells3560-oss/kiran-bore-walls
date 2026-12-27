// Vercel serverless function: emails an order to the shop owner.
// Hard-coded sender credentials (owner's choice); env vars EMAIL_SENDER_ADDRESS /
// EMAIL_SENDER_PASSWORD override them if set.
const nodemailer = require('nodemailer');

const DEFAULT_TO = ['kiranborewells3560@gmail.com', 'satvikmpatil98@gmail.com'];
const EMAIL_SENDER_ADDRESS = 'satvikmpatil98@gmail.com';
const EMAIL_SENDER_PASSWORD = 'zxeg tmpl rssb fdpr';

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { customerName, phone, address, pincode, products, subtotal, gst, total } = req.body || {};
  if (!customerName || !phone || !address || !Array.isArray(products) || products.length === 0 || products.length > 100) {
    return res.status(400).json({ error: 'Invalid order' });
  }
  const user = process.env.EMAIL_SENDER_ADDRESS || EMAIL_SENDER_ADDRESS;
  const pass = process.env.EMAIL_SENDER_PASSWORD || EMAIL_SENDER_PASSWORD;

  const rows = products
    .map((p, i) => {
      const qty = Number(p.quantity) || 0;
      const price = Number(p.price) || 0;
      return `<tr><td style="padding:6px;border:1px solid #ddd">${i + 1}</td><td style="padding:6px;border:1px solid #ddd">${esc(p.name)}</td><td style="padding:6px;border:1px solid #ddd;text-align:center">${qty}</td><td style="padding:6px;border:1px solid #ddd;text-align:right">${money(price)}</td><td style="padding:6px;border:1px solid #ddd;text-align:right">${money(price * qty)}</td></tr>`;
    })
    .join('');
  const html = `<h2>New Order</h2><p><b>Name:</b> ${esc(customerName)}<br><b>Phone:</b> ${esc(phone)}<br><b>Address:</b> ${esc(address)}<br><b>PIN Code:</b> ${esc(pincode)}</p>
<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px"><tr style="background:#f3f3f3"><th style="padding:6px;border:1px solid #ddd">#</th><th style="padding:6px;border:1px solid #ddd">Item</th><th style="padding:6px;border:1px solid #ddd">Qty</th><th style="padding:6px;border:1px solid #ddd">Rate</th><th style="padding:6px;border:1px solid #ddd">Amount</th></tr>${rows}</table>
<p><b>Subtotal:</b> ${money(subtotal)}<br><b>GST (18%):</b> ${money(gst)}<br><b>Total:</b> ${money(total)}</p>`;

  try {
    const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    await transporter.sendMail({
      from: `"Kiran Bore Wells Orders" <${user}>`,
      to: process.env.ORDER_EMAIL_TO || DEFAULT_TO,
      subject: `New Order - ${customerName} - ${money(total)}`,
      html
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Order email failed:', err.message);
    return res.status(500).json({ error: 'Failed to send email' });
  }
};
