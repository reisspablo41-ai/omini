import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder_for_build');

export async function POST(req) {
  try {
    const shipmentDetails = await req.json();

    if (
      !shipmentDetails.trackingNumber ||
      !shipmentDetails.shipper?.email ||
      !shipmentDetails.receiver?.email ||
      !shipmentDetails.status_id?.status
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

    const trackUrl = `https://omnishipdelivery.com/Track/${shipmentDetails.trackingNumber}`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Shipment Confirmed - Omniship Delivery</title>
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
            <p style="color:#ffffff;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;margin:0 0 4px;">Shipment Confirmed</p>
            <p style="color:#ffffff;font-size:24px;font-weight:bold;margin:0;">${shipmentDetails.trackingNumber}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <p style="color:#333333;font-size:15px;line-height:1.6;margin:0 0 24px;">
              Hello,<br /><br />
              Your shipment has been successfully created and is now in our system. Below are the details.
            </p>

            <!-- Status -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="background-color:#f9f9f9;border:1px solid #e0e0e0;padding:16px 20px;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;letter-spacing:1px;">Current Status</p>
                  <p style="margin:0;font-size:17px;font-weight:bold;color:#0d9488;">${shipmentDetails.status_id.status}</p>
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
                  <p style="margin:0;font-size:14px;color:#333333;word-break:break-all;">${shipmentDetails.shipper.email}</p>
                </td>
                <td width="50%" style="padding:12px 0 0 12px;vertical-align:top;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#666666;text-transform:uppercase;">Recipient</p>
                  <p style="margin:0;font-size:14px;color:#333333;word-break:break-all;">${shipmentDetails.receiver.email}</p>
                </td>
              </tr>
            </table>

            <p style="color:#555555;font-size:13px;line-height:1.7;margin:0 0 28px;">
              Our team will process your shipment and update the status as it moves. You will receive an email notification at every major milestone. Use your tracking number to check the real-time status at any time.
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
            <p style="color:#aaaaaa;font-size:11px;margin:6px 0 0;">You received this email because a shipment was created under your email address.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    console.log(`[Email] Sending shipment creation email for tracking: ${shipmentDetails.trackingNumber} via Resend`);

    const { data, error } = await resend.emails.send({
      from: `Omniship Delivery <${process.env.RESEND_FROM_EMAIL}>`,
      to: [shipmentDetails.shipper.email, shipmentDetails.receiver.email, process.env.EMAIL_TO],
      subject: `Shipment Confirmed - Tracking #${shipmentDetails.trackingNumber}`,
      html,
    });

    if (error) {
      throw new Error(error.message);
    }

    console.log(`[Email] Shipment creation email sent successfully:`, data.id);

    return new Response(JSON.stringify({ success: true, id: data.id }), { status: 200 });
  } catch (error) {
    console.error(`[Email] Failed to send shipment creation email:`, error);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Failed to send email' }),
      { status: 500 }
    );
  }
}
