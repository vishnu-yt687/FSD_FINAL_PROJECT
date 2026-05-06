package com.eventhub.controller;

import com.eventhub.dto.*;
import com.eventhub.model.User;
import com.eventhub.repository.UserRepository;
import com.eventhub.security.JwtUtil;
import com.eventhub.service.EmailService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private EmailService emailService;

    // In-memory OTP store for registration verification
    // Key: email, Value: { otp, expiry }
    private final ConcurrentHashMap<String, Map<String, Object>> registrationOtpStore = new ConcurrentHashMap<>();

    // ── STEP 1: Send OTP to email before registration ─────
    // POST /api/auth/send-registration-otp
    @PostMapping("/send-registration-otp")
    public ResponseEntity<?> sendRegistrationOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || !email.contains("@")) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Valid email is required"));
        }
        email = email.toLowerCase().trim();

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("This email is already registered. Please login instead."));
        }

        String otp = String.format("%06d", new Random().nextInt(999999));
        registrationOtpStore.put(email, Map.of(
            "otp",    otp,
            "expiry", LocalDateTime.now().plusMinutes(10)
        ));

        // Send OTP email
        emailService.sendRegistrationOtpEmail(email, otp);
        log.info("Registration OTP for {} : {}", email, otp);

        return ResponseEntity.ok(ApiResponse.ok("OTP sent to " + email, null));
    }

    // ── STEP 2: Verify OTP ────────────────────────────────
    // POST /api/auth/verify-registration-otp
    @PostMapping("/verify-registration-otp")
    public ResponseEntity<?> verifyRegistrationOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String otp   = body.get("otp");

        if (email == null || otp == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email and OTP are required"));
        }
        email = email.toLowerCase().trim();

        Map<String, Object> stored = registrationOtpStore.get(email);
        if (stored == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("No OTP found. Please request a new one."));
        }

        LocalDateTime expiry = (LocalDateTime) stored.get("expiry");
        if (LocalDateTime.now().isAfter(expiry)) {
            registrationOtpStore.remove(email);
            return ResponseEntity.badRequest().body(ApiResponse.error("OTP has expired. Please request a new one."));
        }

        if (!otp.equals(stored.get("otp"))) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid OTP. Please try again."));
        }

        // OTP verified — mark as verified (keep in store for register step)
        registrationOtpStore.put(email, Map.of(
            "otp",      otp,
            "expiry",   expiry,
            "verified", true
        ));

        return ResponseEntity.ok(ApiResponse.ok("Email verified successfully", null));
    }

    // ── STEP 3: Register (only after OTP verified) ────────
    // POST /api/auth/register
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        String email = req.getEmail().toLowerCase().trim();

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("This email is already registered. Please login instead."));
        }
        if (userRepository.existsByRollNumber(req.getRollNumber())) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("This roll number is already registered."));
        }

        // Check OTP was verified
        Map<String, Object> stored = registrationOtpStore.get(email);
        if (stored == null || !Boolean.TRUE.equals(stored.get("verified"))) {
            return ResponseEntity.badRequest()
                .body(ApiResponse.error("Email not verified. Please verify your email with OTP first."));
        }

        User user = new User();
        user.setName(req.getName());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setPhone(req.getPhone());
        user.setRollNumber(req.getRollNumber());
        user.setDepartment(req.getDepartment());
        user.setYear(req.getYear());
        user.setRole("student");
        user.setAvatar(generateAvatar(req.getName()));

        User saved = userRepository.save(user);

        // Remove OTP from store
        registrationOtpStore.remove(email);

        // Send welcome email async
        emailService.sendWelcomeEmail(saved.getName(), saved.getEmail(),
            saved.getRollNumber(), saved.getDepartment(), saved.getYear());

        String token = jwtUtil.generateToken(saved.getId());
        return ResponseEntity.status(201).body(ApiResponse.ok(Map.of("token", token, "user", saved)));
    }

    // POST /api/auth/login
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest req) {
        User user = userRepository.findByEmail(req.getEmail().toLowerCase()).orElse(null);
        if (user == null || !passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            return ResponseEntity.status(401).body(ApiResponse.error("Invalid email or password"));
        }
        String token = jwtUtil.generateToken(user.getId());
        return ResponseEntity.ok(ApiResponse.ok(Map.of("token", token, "user", user)));
    }

    // GET /api/auth/me
    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authorized"));
        return ResponseEntity.ok(ApiResponse.ok(user));
    }

    // POST /api/auth/forgot-password
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        User user = userRepository.findByEmail(email.toLowerCase()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(ApiResponse.error("No account found with this email"));
        }
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setResetOtp(otp);
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(10));
        userRepository.save(user);

        emailService.sendOtpEmail(user.getName(), user.getEmail(), otp);
        log.info("Password reset OTP for {} : {}", email, otp);

        return ResponseEntity.ok(ApiResponse.ok("OTP sent to your email", null));
    }

    // POST /api/auth/reset-password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String email       = body.get("email");
        String otp         = body.get("otp");
        String newPassword = body.get("newPassword");

        User user = userRepository.findByEmail(email.toLowerCase()).orElse(null);
        if (user == null) return ResponseEntity.status(404).body(ApiResponse.error("No account found with this email"));
        if (!otp.equals(user.getResetOtp())) return ResponseEntity.badRequest().body(ApiResponse.error("Invalid OTP"));
        if (user.getResetOtpExpiry() == null || LocalDateTime.now().isAfter(user.getResetOtpExpiry())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("OTP has expired. Please request a new one."));
        }
        if (newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Password must be at least 6 characters"));
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetOtp(null);
        user.setResetOtpExpiry(null);
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok("Password reset successfully", null));
    }

    private String generateAvatar(String name) {
        String[] parts = name.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String p : parts) if (!p.isEmpty()) sb.append(Character.toUpperCase(p.charAt(0)));
        return sb.length() > 2 ? sb.substring(0, 2) : sb.toString();
    }
}
