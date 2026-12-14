import { Resend } from "resend";
import {
  AppointmentConfirmationEmail,
  type AppointmentConfirmationEmailProps,
} from "@/components/emails/AppointmentConfirmationEmail";

const DEFAULT_FROM_EMAIL = "DentWise <onboarding@resend.dev>";
const DEFAULT_TO_EMAIL = "ehtashamfaryad29@gmail.com";

export function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export async function sendAppointmentBookingEmail(
  details: AppointmentConfirmationEmailProps,
): Promise<{ sent: boolean; id?: string; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    console.warn("RESEND_API_KEY is not set; skipping booking email.");
    return { sent: false, error: "RESEND_API_KEY is not configured." };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const to = process.env.RESEND_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;

  try {
    const { data, error } = await resend.emails.send({
      from,
      to,
      subject: `Appointment Confirmed: ${details.doctorName} on ${details.date} at ${details.time}`,
      react: AppointmentConfirmationEmail(details),
    });

    if (error) {
      console.error("Failed to send booking email via Resend:", error.message);
      return { sent: false, error: error.message };
    }

    return { sent: true, id: data?.id };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown email sending error.";
    console.error("Error sending booking email:", message);
    return { sent: false, error: message };
  }
}
