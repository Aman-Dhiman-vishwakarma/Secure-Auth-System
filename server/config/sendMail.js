import { createTransport } from "nodemailer";

const sendMail = async ({ email, subject, html }) => {
  const transport = createTransport({
    host: "smtp.gmail.com",
    port: 465,
    auth: {
      user: process.env.USER,
      pass: process.env.PASSWORD,
    },
  });

  await transport.sendMail({
    from: `"Auth Backend" <${process.env.USER}>`,
    to: email,
    subject,
    html,
  });
};

export default sendMail;
