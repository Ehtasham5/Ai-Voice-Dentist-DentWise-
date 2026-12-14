import { render } from "@react-email/components";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppointmentConfirmationEmail } from "@/components/emails/AppointmentConfirmationEmail";

const mockSend = vi.fn();

vi.mock("resend", () => ({
  Resend: vi.fn(() => ({
    emails: {
      send: mockSend,
    },
  })),
}));

describe("Resend booking notification email", () => {
  const sampleDetails = {
    patientName: "Alex Taylor",
    patientEmail: "alex@example.com",
    doctorName: "Dr. Sarah Mitchell",
    doctorSpeciality: "General Dentistry",
    date: "2027-06-15",
    time: "10:00 AM",
    duration: 30,
    reason: "Routine Checkup & Cleaning",
  };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.RESEND_API_KEY = "re_test_key";
    delete process.env.RESEND_FROM_EMAIL;
    delete process.env.RESEND_TO_EMAIL;
  });

  it("renders the React Email template cleanly", async () => {
    const html = await render(AppointmentConfirmationEmail(sampleDetails));
    expect(html).toContain("DentWise Appointment Booked");
    expect(html).toContain("Alex Taylor");
    expect(html).toContain("Dr. Sarah Mitchell");
    expect(html).toContain("2027-06-15");
    expect(html).toContain("10:00 AM");
  });

  it("sends booking confirmation email to ehtashamfaryad29@gmail.com", async () => {
    mockSend.mockResolvedValue({ data: { id: "email_123" }, error: null });
    const { sendAppointmentBookingEmail } = await import("@/lib/resend");

    const result = await sendAppointmentBookingEmail(sampleDetails);

    expect(result).toEqual({ sent: true, id: "email_123" });
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "DentWise <onboarding@resend.dev>",
        to: "ehtashamfaryad29@gmail.com",
        subject:
          "Appointment Confirmed: Dr. Sarah Mitchell on 2027-06-15 at 10:00 AM",
      }),
    );
  });

  it("handles missing API key and Resend API errors gracefully without throwing", async () => {
    const { sendAppointmentBookingEmail } = await import("@/lib/resend");

    delete process.env.RESEND_API_KEY;
    const missingResult = await sendAppointmentBookingEmail(sampleDetails);
    expect(missingResult.sent).toBe(false);
    expect(mockSend).not.toHaveBeenCalled();

    process.env.RESEND_API_KEY = "re_test_key";
    mockSend.mockResolvedValue({
      data: null,
      error: { message: "Rate limit exceeded" },
    });
    const failedResult = await sendAppointmentBookingEmail(sampleDetails);
    expect(failedResult).toEqual({
      sent: false,
      error: "Rate limit exceeded",
    });
  });
});
