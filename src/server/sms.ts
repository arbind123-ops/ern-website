import "server-only";

/**
 * SMS delivery for OTP and notifications.
 * SMS_MODE=sparrow uses Sparrow SMS (https://docs.sparrowsms.com) with SPARROW_TOKEN + SPARROW_FROM.
 * Any other value logs the message to the server console (development / preview).
 */
export async function sendSms(to: string, text: string): Promise<void> {
  if (process.env.SMS_MODE === "sparrow") {
    const res = await fetch("https://api.sparrowsms.com/v2/sms/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: process.env.SPARROW_TOKEN, from: process.env.SPARROW_FROM, to, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`SMS failed: ${res.status}`);
    return;
  }
  console.info(`[sms:console] to=${to} text=${text}`);
}
