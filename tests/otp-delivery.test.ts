import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sendCloudflareEmail } from "@/lib/email/cloudflare-email-transport";
import { sendOtpEmail } from "@/lib/email/send-otp-email";

vi.mock("@/lib/email/cloudflare-email-transport", () => ({
  sendCloudflareEmail: vi.fn(),
}));

const message = { email: "test@example.com", code: "424242", name: "QA" };

beforeEach(() => {
  vi.stubEnv("E2E_TEST_MODE", "1");
  vi.stubEnv("E2E_FIXED_OTP", message.code);
  vi.stubEnv("HR_EMAIL_FROM", "noreply@example.com");
  vi.stubEnv("DATABASE_URL", "postgresql://qa:qa@127.0.0.1:5432/vn_insurance_fti_qa?schema=public");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it("does not email a fixed OTP on the local QA server", async () => {
  await sendOtpEmail(message);
  expect(sendCloudflareEmail).not.toHaveBeenCalled();
});

it.each([
  ["E2E_TEST_MODE", "0"],
  ["E2E_FIXED_OTP", ""],
  ["HR_EMAIL_FROM", "hr@company.vn"],
  ["DATABASE_URL", "postgresql://qa:qa@db.example.com/vn_insurance_fti_qa"],
  ["DATABASE_URL", "postgresql://qa:qa@localhost/production"],
])("keeps delivery enabled outside the local fixture (%s = %s)", async (key, value) => {
  vi.stubEnv(key, value);
  await sendOtpEmail(message);
  expect(sendCloudflareEmail).toHaveBeenCalledOnce();
});
