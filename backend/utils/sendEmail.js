const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, html }) => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPassword = process.env.EMAIL_PASSWORD
    ?.replace(/\s+/g, "")
    .trim();

  if (!emailUser || !emailPassword) {
    throw new Error("Email credentials are missing");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPassword,
    },
  });

  await transporter.verify();

  return transporter.sendMail({
    from: `"BudgetBuddy" <${emailUser}>`,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;