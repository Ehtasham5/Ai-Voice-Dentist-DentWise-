import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

export interface AppointmentConfirmationEmailProps {
  patientName: string;
  patientEmail: string;
  doctorName: string;
  doctorSpeciality: string;
  date: string;
  time: string;
  duration: number;
  reason: string;
}

export function AppointmentConfirmationEmail({
  patientName,
  patientEmail,
  doctorName,
  doctorSpeciality,
  date,
  time,
  duration,
  reason,
}: AppointmentConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        New dental appointment booked with {doctorName} on {date} at {time}
      </Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Heading style={styles.heading}>DentWise Appointment Booked</Heading>
          <Text style={styles.paragraph}>
            A new dental appointment has been scheduled. Here are the booking
            details:
          </Text>

          <Section style={styles.detailsBox}>
            <Text style={styles.detailRow}>
              <strong>Patient:</strong> {patientName || "Patient"} (
              {patientEmail})
            </Text>
            <Text style={styles.detailRow}>
              <strong>Doctor:</strong> {doctorName} ({doctorSpeciality})
            </Text>
            <Text style={styles.detailRow}>
              <strong>Date:</strong> {date}
            </Text>
            <Text style={styles.detailRow}>
              <strong>Time:</strong> {time} ({duration} minutes)
            </Text>
            <Text style={styles.detailRow}>
              <strong>Reason:</strong> {reason}
            </Text>
            <Text style={styles.detailRow}>
              <strong>Status:</strong> CONFIRMED
            </Text>
          </Section>

          <Hr style={styles.divider} />
          <Text style={styles.footer}>
            Sent automatically by AI Voice Dentist (DentWise).
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: "#f6f7f9",
    fontFamily: "Arial, sans-serif",
    margin: 0,
    padding: "24px 0",
  },
  container: {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    margin: "0 auto",
    maxWidth: "560px",
    padding: "32px",
    border: "1px solid #e5e7eb",
  },
  heading: {
    color: "#111827",
    fontSize: "22px",
    fontWeight: "700",
    margin: "0 0 12px",
  },
  paragraph: {
    color: "#4b5563",
    fontSize: "14px",
    lineHeight: "1.6",
    margin: "0 0 20px",
  },
  detailsBox: {
    backgroundColor: "#f9fafb",
    borderRadius: "8px",
    padding: "16px 20px",
    border: "1px solid #e5e7eb",
  },
  detailRow: {
    color: "#111827",
    fontSize: "14px",
    lineHeight: "1.6",
    margin: "4px 0",
  },
  divider: {
    borderColor: "#e5e7eb",
    margin: "24px 0 16px",
  },
  footer: {
    color: "#6b7280",
    fontSize: "12px",
    margin: 0,
  },
};

export default AppointmentConfirmationEmail;
