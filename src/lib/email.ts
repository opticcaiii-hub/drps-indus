// FIX H5: Email logic moved to a shared lib — no more self HTTP fetch
// FIX H2: All user input escaped before HTML interpolation
import { Reservation, Order } from './storage';

// FIX H2: HTML escape helper
function escHtml(s: string | number): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatReservationEmail(r: Reservation): {
  subject: string;
  html: string;
} {
  return {
    subject: `New Reservation - ${escHtml(r.guestName)} - Ref#${escHtml(r.refNumber)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0A1628; color: #C9A84C; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Indus Hotel</h1>
          <p style="margin: 4px 0 0; font-size: 14px; color: #fff;">New Reservation Notification</p>
        </div>
        <div style="padding: 24px; background: #f9f9f9;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;width:180px;">Reference Number</td><td style="padding:10px;border-bottom:1px solid #eee;font-weight:bold;color:#C9A84C;">${escHtml(r.refNumber)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Guest Name</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.guestName)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Phone</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.phone)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Room Type</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.roomType)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Check-in</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.checkIn)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Check-out</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.checkOut)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Guests</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.guests)}</td></tr>
            <tr><td style="padding:10px;border-bottom:1px solid #eee;color:#666;">Nights</td><td style="padding:10px;border-bottom:1px solid #eee;">${escHtml(r.nights)}</td></tr>
            <tr><td style="padding:10px;color:#666;">Total Price</td><td style="padding:10px;font-weight:bold;font-size:18px;color:#0A1628;">PKR ${escHtml(r.totalPrice.toLocaleString())} <span style="font-size:12px;color:#666;">(tax included)</span></td></tr>
          </table>
          <p style="color:#999;font-size:12px;margin-top:16px;">Booked At: ${new Date(r.createdAt).toLocaleString()}</p>
        </div>
        <div style="background:#0A1628;color:#fff;padding:12px;text-align:center;font-size:12px;">
          Indus Hotel • Thandi Sarak, Hyderabad • +92-22-2782514
        </div>
      </div>
    `,
  };
}

function formatOrderEmail(o: Order): { subject: string; html: string } {
  const itemRows = o.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee;">${escHtml(i.name)}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${escHtml(i.quantity)}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">PKR ${escHtml((i.price * i.quantity).toLocaleString())}</td>
        </tr>`
    )
    .join('');

  return {
    subject: `New Room Service Order - Room ${escHtml(o.roomNumber)}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0A1628; color: #C9A84C; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Indus Hotel</h1>
          <p style="margin: 4px 0 0; font-size: 14px; color: #fff;">New Room Service Order</p>
        </div>
        <div style="padding: 24px; background: #f9f9f9;">
          <p><strong>Order #${escHtml(o.orderNumber)}</strong> — Room <strong>${escHtml(o.roomNumber)}</strong></p>
          <table style="width:100%;border-collapse:collapse;margin-top:16px;">
            <thead><tr style="background:#0A1628;color:#fff;">
              <th style="padding:10px;text-align:left;">Item</th>
              <th style="padding:10px;text-align:center;">Qty</th>
              <th style="padding:10px;text-align:right;">Price</th>
            </tr></thead>
            <tbody>${itemRows}</tbody>
          </table>
          <p style="text-align:right;margin-top:12px;font-size:18px;font-weight:bold;color:#0A1628;">Total: PKR ${escHtml(o.totalPrice.toLocaleString())}</p>
          <p style="color:#999;font-size:12px;">Order Time: ${new Date(o.createdAt).toLocaleString()}</p>
        </div>
        <div style="background:#0A1628;color:#fff;padding:12px;text-align:center;font-size:12px;">
          Indus Hotel • Thandi Sarak, Hyderabad • +92-22-2782514
        </div>
      </div>
    `,
  };
}

// FIX M8: Resend client at module scope (shared across warm invocations)
let resendClient: import('resend').Resend | null = null;
async function getResend() {
  if (resendClient) return resendClient;
  const { Resend } = await import('resend');
  resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

async function sendEmail(subject: string, html: string): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.warn('[email] ADMIN_EMAIL not configured — skipping email');
    return;
  }
  const resend = await getResend();
  const { error } = await resend.emails.send({
    from: 'Indus Hotel <noreply@resend.dev>',
    to: adminEmail,
    subject,
    html,
  });
  if (error) {
    console.error('[email] Resend error:', error);
  }
}

export async function sendReservationEmail(r: Reservation): Promise<void> {
  const { subject, html } = formatReservationEmail(r);
  await sendEmail(subject, html);
}

export async function sendOrderEmail(o: Order): Promise<void> {
  const { subject, html } = formatOrderEmail(o);
  await sendEmail(subject, html);
}
