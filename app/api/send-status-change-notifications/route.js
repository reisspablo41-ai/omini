import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder');

export async function POST(req) {
  try {
    const shipmentData = await req.json();

    if (
      !shipmentData.trackingNumber ||
      !shipmentData.shipper?.email ||
      !shipmentData.receiver?.email ||
      !shipmentData.status_id?.status
    ) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required fields' }),
        { status: 400 }
      );
    }

    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 're_123456789') {
      console.warn('Email notifications skipped: RESEND_API_KEY not configured in .env');
      return new Response(JSON.stringify({ success: true, skipped: true }), { status: 200 });
    }

    const trackUrl = `https://omnishipdelivery.com/Track/${shipmentData.trackingNumber}`;
    const status = shipmentData.status_id.status;

    const isDelivered = /delivered|completed/i.test(status);
    const isCancelled = /cancel|hold|delayed/i.test(status);
    const accentColor = isDelivered ? '#22c55e' : isCancelled ? '#ef4444' : '#0d9488';
    const accentText = isDelivered ? '#15803d' : isCancelled ? '#b91c1c' : '#0f766e';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shipment Update - Omniship Delivery</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e0e0e0;">

        <!-- Header -->
        <tr>
          <td style="background-color:#0f172a;padding:28px 40px;text-align:center;">
            <p style="color:#ffffff;font-size:20px;font-weight:bold;margin:0;letter-spacing:1px;">Omniship Delivery</p>
          </td>
        </tr>

        <!-- Title band -->
        <tr>
          <td style="background-color:#0d9488;padding:16px 40px;text-align:center;">
            <p style="color:#ffffff;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;margin:0 0 4px;">Shipment Update</p>
            <p style="color:#ffffff;font-size:24px;font-weight:bold;margin:0;">${shipmentData.trackingNumber}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <p style="color:#333333;font-size:15px;line-height:1.6;margin:0 0 24px;">
              Hello,<br /><br />
              We have an update on your shipment. Here is the current status.
            </p>

            <!-- Status -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="background-color:#f9f9f9;border:1px solid #e0e0e0;border-left:4px solid ${accentColor};padding:20px 24px;text-align:center;">
                  <p style="margin:0 0 6px;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;letter-spacing:1px;">Status Updated To</p>
                  <p style="margin:0;font-size:22px;font-weight:bold;color:${accentText};">${status}</p>
                </td>
              </tr>
            </table>

            <!-- Tracking number -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="background-color:#f9f9f9;border:1px solid #e0e0e0;padding:16px 20px;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;letter-spacing:1px;">Tracking Number</p>
                  <p style="margin:0;font-size:17px;font-weight:bold;color:#333333;">${shipmentData.trackingNumber}</p>
                </td>
              </tr>
            </table>

            <!-- Parties -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="padding-bottom:10px;border-bottom:1px solid #e0e0e0;">
                  <p style="margin:0;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;letter-spacing:1px;">Shipment Parties</p>
                </td>
              </tr>
              <tr>
                <td width="50%" style="padding:12px 12px 0 0;vertical-align:top;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;">Sender</p>
                  <p style="margin:0;font-size:14px;color:#333333;word-break:break-all;">${shipmentData.shipper.email}</p>
                </td>
                <td width="50%" style="padding:12px 0 0 12px;vertical-align:top;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;">Recipient</p>
                  <p style="margin:0;font-size:14px;color:#333333;word-break:break-all;">${shipmentData.receiver.email}</p>
                </td>
              </tr>
            </table>

            <p style="color:#555555;font-size:13px;line-height:1.7;margin:0 0 28px;">
              Track your shipment in real time using the link below. If you have any questions about this update, please contact our support team.
            </p>

            <!-- CTA -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td align="center">
                  <a href="${trackUrl}" style="display:inline-block;background-color:#0d9488;color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none;padding:13px 32px;">
                    Track Your Shipment
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color:#f9f9f9;border-top:1px solid #e0e0e0;padding:20px 40px;text-align:center;">
            <p style="color:#888888;font-size:12px;margin:0 0 6px;">Need help? Contact us at <a href="mailto:omnishipdelivery@gmail.com" style="color:#0d9488;text-decoration:none;">omnishipdelivery@gmail.com</a></p>
            <p style="color:#aaaaaa;font-size:11px;margin:0;">© ${new Date().getFullYear()} Omniship Delivery. All rights reserved.</p>
            <p style="color:#aaaaaa;font-size:11px;margin:6px 0 0;">You received this email because your address is linked to shipment ${shipmentData.trackingNumber}.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    console.log(`[Email] Sending status change notification for tracking: ${shipmentData.trackingNumber} via Resend`);

    const { data, error } = await resend.emails.send({
      from: `Omniship Delivery <${process.env.RESEND_FROM_EMAIL}>`,
      to: [shipmentData.shipper.email, shipmentData.receiver.email, process.env.EMAIL_TO],
      subject: `Shipment Update - #${shipmentData.trackingNumber} is now ${status}`,
      html,
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log(`[Email] Status change notification sent successfully:`, data.id);

    return new Response(JSON.stringify({ success: true, id: data.id }), { status: 200 });
  } catch (error) {
    console.error(`[Email] Failed to send status change notification:`, error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Failed to send email' }),
      { status: 500 }
    );
  }
}
