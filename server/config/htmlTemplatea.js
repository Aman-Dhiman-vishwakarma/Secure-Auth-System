
export const verifyEmailTemplate = (token) => {
  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/+$/, "");

  const verificationUrl =
    `${frontendUrl}/verify/${encodeURIComponent(token)}`;

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <title>Verify Your Email</title>
  </head>
  <body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,sans-serif;">
    
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:40px 20px;">
          
          <table
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="
              background:#ffffff;
              border-radius:12px;
              padding:40px;
              box-shadow:0 2px 10px rgba(0,0,0,0.08);
            "
          >
            <tr>
              <td align="center">

                <h1 style="color:#111827;margin-bottom:10px;">
                  Verify Your Email
                </h1>

                <p style="font-size:16px;color:#4b5563;line-height:1.6;">
                  Thank you for signing up.
                  Please verify your email address by clicking the button below.
                </p>

                <a
                  href="${verificationUrl}"
                  style="
                    display:inline-block;
                    margin-top:20px;
                    background:#2563eb;
                    color:#ffffff;
                    text-decoration:none;
                    padding:14px 28px;
                    border-radius:8px;
                    font-size:16px;
                    font-weight:bold;
                  "
                >
                  Verify Email
                </a>

                <p style="margin-top:30px;color:#6b7280;font-size:14px;">
                  If the button above doesn't work, copy and paste this link into your browser:
                </p>

                <p
                  style="
                    word-break:break-all;
                    color:#2563eb;
                    font-size:14px;
                  "
                >
                  ${verificationUrl}
                </p>

                <hr
                  style="
                    margin:30px 0;
                    border:none;
                    border-top:1px solid #e5e7eb;
                  "
                />

                <p style="font-size:12px;color:#9ca3af;">
                  This verification link may expire after some time.
                  If you did not create this account, you can safely ignore this email.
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

export const generateLoginOtpTemplate = (otp) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
  </head>
  <body style="font-family: Arial, sans-serif; background:#f5f5f5; padding:20px;">
    
    <div style="
      max-width:600px;
      margin:auto;
      background:white;
      padding:30px;
      border-radius:10px;
      text-align:center;
    ">
      
      <h2 style="color:#333;">
        Login Verification
      </h2>

      <p style="color:#666;">
        Use the OTP below to login to your account.
      </p>

      <div style="
        font-size:32px;
        font-weight:bold;
        letter-spacing:8px;
        margin:30px 0;
        color:#2563eb;
      ">
        ${otp}
      </div>

      <p style="color:#666;">
        This OTP will expire in 5 minutes.
      </p>

      <p style="color:#999;font-size:14px;">
        If you did not request this OTP, please ignore this email.
      </p>

    </div>

  </body>
  </html>
  `;
};