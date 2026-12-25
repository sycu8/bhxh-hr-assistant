import { sendCloudflareEmail } from "@/lib/email/cloudflare-email-transport";

export async function sendOtpEmail(params: {
  email: string;
  code: string;
  name: string;
}) {
  // Local Playwright uses a seeded account and a fixed code. Never send it by email.
  if (
    process.env.E2E_TEST_MODE === "1" &&
    process.env.E2E_FIXED_OTP?.trim() &&
    process.env.HR_EMAIL_FROM === "noreply@example.com" &&
    /^postgres(?:ql)?:\/\/[^/]*@(?:127\.0\.0\.1|localhost)(?::\d+)?\/vn_insurance_fti_qa(?:\?|$)/.test(
      process.env.DATABASE_URL ?? "",
    )
  ) return;

  const subject = "Mã đăng nhập Cổng HR FPT Telecom";
  const text =
    `Xin chào ${params.name},\n\n` +
    `Mã OTP của bạn là: ${params.code}\n` +
    `Mã có hiệu lực 10 phút. Không chia sẻ mã này với người khác.\n\n` +
    `— Cổng HR FPT Telecom`;
  const html =
    `<p>Xin chào <strong>${params.name}</strong>,</p>` +
    `<p>Mã OTP của bạn là: <strong style="font-size:1.25rem;letter-spacing:0.2em">${params.code}</strong></p>` +
    `<p>Mã có hiệu lực 10 phút. Không chia sẻ mã này với người khác.</p>` +
    `<p>— Cổng HR FPT Telecom</p>`;

  await sendCloudflareEmail({
    to: params.email,
    fromName: "Cổng HR FPT Telecom",
    subject,
    text,
    html,
  });
}
