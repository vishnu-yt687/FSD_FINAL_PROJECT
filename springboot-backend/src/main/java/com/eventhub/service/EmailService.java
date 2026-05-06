package com.eventhub.service;

import com.eventhub.model.Event;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@eventhub.com}")
    private String fromEmail;

    private boolean isEmailConfigured() {
        return mailSender != null &&
               !fromEmail.equals("your_gmail@gmail.com") &&
               !fromEmail.equals("noreply@eventhub.com");
    }

    @Async
    public void sendWelcomeEmail(String name, String email, String rollNumber,
                                  String department, String year) {
        if (!isEmailConfigured()) {
            log.info("Email not configured — skipping welcome email to {}", email);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("\"EventHub 🎟️\" <" + fromEmail + ">");
            helper.setTo(email);
            helper.setSubject("🎉 Welcome to EventHub — Account Created Successfully!");
            helper.setText(buildWelcomeHtml(name, email, rollNumber, department, year), true);
            mailSender.send(message);
            log.info("✅ Welcome email sent to {}", email);
        } catch (Exception e) {
            log.error("❌ Failed to send welcome email: {}", e.getMessage());
        }
    }

    @Async
    public void sendTicketEmail(String studentName, String email, String ticketId,
                                 Event event, double amount, int ticketCount) {
        if (!isEmailConfigured()) {
            log.info("Email not configured — skipping ticket email to {}", email);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("\"EventHub 🎟️\" <" + fromEmail + ">");
            helper.setTo(email);
            helper.setSubject("🎫 Ticket Confirmed — " + event.getTitle());
            helper.setText(buildTicketHtml(studentName, ticketId, event, amount, ticketCount), true);
            mailSender.send(message);
            log.info("✅ Ticket email sent to {}", email);
        } catch (Exception e) {
            log.error("❌ Failed to send ticket email: {}", e.getMessage());
        }
    }

    @Async
    public void sendRegistrationOtpEmail(String email, String otp) {
        if (!isEmailConfigured()) {
            log.info("Email not configured — Registration OTP for {} is: {}", email, otp);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("\"EventHub 🎟️\" <" + fromEmail + ">");
            helper.setTo(email);
            helper.setSubject("🔐 Verify Your Email — EventHub Registration OTP");
            helper.setText(buildRegistrationOtpHtml(email, otp), true);
            mailSender.send(message);
            log.info("✅ Registration OTP email sent to {}", email);
        } catch (Exception e) {
            log.error("❌ Failed to send registration OTP email: {}", e.getMessage());
        }
    }

    @Async
    public void sendOtpEmail(String name, String email, String otp) {        if (!isEmailConfigured()) {
            log.info("Email not configured — OTP for {} is: {}", email, otp);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("\"EventHub 🎟️\" <" + fromEmail + ">");
            helper.setTo(email);
            helper.setSubject("🔐 Your EventHub Password Reset OTP");
            helper.setText(buildOtpHtml(name, otp), true);
            mailSender.send(message);
            log.info("✅ OTP email sent to {}", email);
        } catch (Exception e) {
            log.error("❌ Failed to send OTP email: {}", e.getMessage());
        }
    }

    private String buildWelcomeHtml(String name, String email, String rollNumber,
                                     String department, String year) {
        return """
            <!DOCTYPE html><html><head><meta charset="utf-8"/>
            <style>
              body{font-family:'Segoe UI',Arial,sans-serif;background:#f0f2f5;margin:0;padding:0}
              .wrapper{max-width:600px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)}
              .header{background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:36px 32px;text-align:center;color:white}
              .header h1{margin:0;font-size:28px;font-weight:800}
              .body{padding:32px}
              .info-box{background:#f8f9ff;border-left:4px solid #4f46e5;border-radius:8px;padding:16px 20px;margin:20px 0}
              .info-row{display:flex;justify-content:space-between;padding:6px 0;font-size:14px;border-bottom:1px solid #eee}
              .info-row:last-child{border-bottom:none}
              .footer{background:#0f172a;color:rgba(255,255,255,0.6);text-align:center;padding:20px;font-size:13px}
            </style></head><body>
            <div class="wrapper">
              <div class="header">
                <div style="font-size:48px;margin-bottom:12px">🎟️</div>
                <h1>Welcome to EventHub!</h1>
                <p style="margin:8px 0 0;opacity:.85">Your account has been created successfully</p>
              </div>
              <div class="body">
                <p style="font-size:18px;font-weight:700;color:#0f172a">Hi %s! 👋</p>
                <p style="color:#555;font-size:15px;line-height:1.7">
                  You're now part of <strong>EventHub</strong> — your college's official event ticket booking platform.
                </p>
                <div class="info-box">
                  <div class="info-row"><span style="color:#888">Name</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">Email</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">Roll Number</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">Department</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">Year</span><span style="font-weight:600">%s</span></div>
                </div>
              </div>
              <div class="footer">© 2026 EventHub · Department Event Booking System</div>
            </div></body></html>
            """.formatted(name, name, email, rollNumber, department, year);
    }

    private String buildTicketHtml(String studentName, String ticketId, Event event,
                                    double amount, int ticketCount) {
        String amountStr = amount == 0 ? "Free Entry" : "₹" + (int) amount + " Paid";
        return """
            <!DOCTYPE html><html><head><meta charset="utf-8"/>
            <style>
              body{font-family:'Segoe UI',Arial,sans-serif;background:#f0f2f5;margin:0;padding:0}
              .wrapper{max-width:600px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)}
              .header{background:linear-gradient(135deg,#10b981,#059669);padding:36px 32px;text-align:center;color:white}
              .body{padding:32px}
              .ticket-box{border:2px dashed #4f46e5;border-radius:12px;padding:24px;text-align:center;margin:20px 0;background:#f8f9ff}
              .ticket-id{font-size:28px;font-weight:800;color:#4f46e5;letter-spacing:3px}
              .info-box{background:#f8f9ff;border-radius:8px;padding:16px 20px;margin:16px 0}
              .info-row{display:flex;justify-content:space-between;padding:8px 0;font-size:14px;border-bottom:1px solid #eee}
              .info-row:last-child{border-bottom:none}
              .reminder{background:#fef3c7;border-left:4px solid #f59e0b;border-radius:8px;padding:14px 18px;margin:20px 0;font-size:14px;color:#555}
              .footer{background:#0f172a;color:rgba(255,255,255,0.6);text-align:center;padding:20px;font-size:13px}
            </style></head><body>
            <div class="wrapper">
              <div class="header">
                <div style="font-size:48px;margin-bottom:12px">✅</div>
                <h1 style="margin:0;font-size:26px;font-weight:800">Registration Confirmed!</h1>
              </div>
              <div class="body">
                <p style="font-size:16px;color:#555">Hi <strong>%s</strong>, your registration is confirmed!</p>
                <div class="ticket-box">
                  <div style="font-size:12px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">Your Ticket ID</div>
                  <div class="ticket-id">%s</div>
                  <div style="margin-top:10px;background:%s;color:%s;padding:6px 16px;border-radius:20px;display:inline-block;font-weight:700;font-size:14px">%s</div>
                </div>
                <h2 style="font-size:20px;font-weight:800;color:#0f172a;margin:20px 0 8px">%s</h2>
                <div class="info-box">
                  <div class="info-row"><span style="color:#888">📅 Date</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">🕐 Time</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">📍 Venue</span><span style="font-weight:600">%s</span></div>
                  <div class="info-row"><span style="color:#888">🎫 Tickets</span><span style="font-weight:600">%d</span></div>
                  <div class="info-row"><span style="color:#888">🏛️ Organizer</span><span style="font-weight:600">%s</span></div>
                </div>
                <div class="reminder">
                  📌 <strong>Reminder:</strong> Please carry Ticket ID <strong>%s</strong> on the day of the event.
                </div>
              </div>
              <div class="footer">© 2026 EventHub · Department Event Booking System</div>
            </div></body></html>
            """.formatted(
                studentName, ticketId,
                amount == 0 ? "#d1fae5" : "#fef3c7",
                amount == 0 ? "#065f46" : "#92400e",
                amountStr,
                event.getTitle(), event.getDate(), event.getTime(),
                event.getVenue(), ticketCount, event.getOrganizer(), ticketId
        );
    }

    private String buildRegistrationOtpHtml(String email, String otp) {
        return """
            <!DOCTYPE html><html><head><meta charset="utf-8"/>
            <style>
              body{font-family:'Segoe UI',Arial,sans-serif;background:#f0f2f5;margin:0;padding:0}
              .wrapper{max-width:560px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)}
              .header{background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:36px 32px;text-align:center;color:white}
              .header h1{margin:0;font-size:26px;font-weight:800}
              .body{padding:32px;text-align:center}
              .otp-box{background:#f8f9ff;border:2px dashed #4f46e5;border-radius:12px;padding:28px;margin:24px 0}
              .otp-label{font-size:13px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px}
              .otp-code{font-size:42px;font-weight:800;color:#4f46e5;letter-spacing:10px}
              .expiry{color:#ef4444;font-size:14px;font-weight:600;margin-top:12px}
              .text{color:#555;font-size:15px;line-height:1.7}
              .warning{background:#fff3cd;border-left:4px solid #f59e0b;border-radius:8px;padding:12px 16px;margin:20px 0;font-size:13px;color:#555;text-align:left}
              .footer{background:#0f172a;color:rgba(255,255,255,0.6);text-align:center;padding:20px;font-size:13px}
            </style></head><body>
            <div class="wrapper">
              <div class="header">
                <div style="font-size:48px;margin-bottom:12px">🎟️</div>
                <h1>Verify Your Email</h1>
                <p style="margin:8px 0 0;opacity:.85">Complete your EventHub registration</p>
              </div>
              <div class="body">
                <p class="text">You're almost there! Enter the OTP below to verify <strong>%s</strong> and create your account.</p>
                <div class="otp-box">
                  <div class="otp-label">Your One-Time Password</div>
                  <div class="otp-code">%s</div>
                  <div class="expiry">⏱ Expires in 10 minutes</div>
                </div>
                <div class="warning">⚠️ <strong>Never share this OTP</strong> with anyone. If you didn't request this, ignore this email.</div>
              </div>
              <div class="footer">© 2026 EventHub · Department Event Booking System</div>
            </div></body></html>
            """.formatted(email, otp);
    }

    private String buildOtpHtml(String name, String otp) {
        return """
            <!DOCTYPE html><html><head><meta charset="utf-8"/>
            <style>
              body{font-family:'Segoe UI',Arial,sans-serif;background:#f0f2f5;margin:0;padding:0}
              .wrapper{max-width:560px;margin:30px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)}
              .header{background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:36px 32px;text-align:center;color:white}
              .body{padding:32px;text-align:center}
              .otp-box{background:#f8f9ff;border:2px dashed #4f46e5;border-radius:12px;padding:28px;margin:24px 0}
              .otp-code{font-size:42px;font-weight:800;color:#4f46e5;letter-spacing:10px}
              .warning{background:#fef3c7;border-left:4px solid #f59e0b;border-radius:8px;padding:12px 16px;margin:20px 0;font-size:13px;color:#555;text-align:left}
              .footer{background:#0f172a;color:rgba(255,255,255,0.6);text-align:center;padding:20px;font-size:13px}
            </style></head><body>
            <div class="wrapper">
              <div class="header">
                <div style="font-size:48px;margin-bottom:12px">🔐</div>
                <h1 style="margin:0;font-size:26px;font-weight:800">Password Reset OTP</h1>
              </div>
              <div class="body">
                <p style="color:#555;font-size:15px;line-height:1.7">Hi <strong>%s</strong>, use the OTP below to reset your password.</p>
                <div class="otp-box">
                  <div style="font-size:13px;color:#888;text-transform:uppercase;letter-spacing:1px;margin-bottom:12px">Your One-Time Password</div>
                  <div class="otp-code">%s</div>
                  <div style="color:#ef4444;font-size:14px;font-weight:600;margin-top:12px">⏱ Expires in 10 minutes</div>
                </div>
                <div class="warning">⚠️ <strong>Never share this OTP</strong> with anyone. If you didn't request this, ignore this email.</div>
              </div>
              <div class="footer">© 2026 EventHub · Department Event Booking System</div>
            </div></body></html>
            """.formatted(name, otp);
    }
}
