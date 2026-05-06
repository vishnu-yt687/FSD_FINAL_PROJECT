package com.eventhub.controller;

import com.eventhub.dto.ApiResponse;
import com.eventhub.dto.RegistrationRequest;
import com.eventhub.model.Event;
import com.eventhub.model.Registration;
import com.eventhub.model.User;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.RegistrationRepository;
import com.eventhub.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {

    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private EventRepository eventRepository;
    @Autowired private EmailService emailService;

    // GET /api/registrations
    @GetMapping
    public ResponseEntity<?> getRegistrations(
            @RequestParam(required = false) String eventId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String userId,
            @AuthenticationPrincipal User user) {

        if (user == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authorized"));

        List<Registration> regs;

        if ("admin".equals(user.getRole())) {
            // Admin: filter by userId if provided, else all
            if (userId != null) {
                regs = registrationRepository.findByUserId(userId);
            } else if (eventId != null) {
                regs = registrationRepository.findByEventId(eventId);
            } else {
                regs = registrationRepository.findAll();
            }
        } else {
            // Student: own registrations only
            regs = registrationRepository.findByUserId(user.getId());
        }

        // Apply status filter
        if (status != null) {
            regs = regs.stream().filter(r -> status.equals(r.getStatus())).toList();
        }

        // Populate event details
        List<Map<String, Object>> enriched = regs.stream()
            .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
            .map(r -> enrichRegistration(r))
            .toList();

        return ResponseEntity.ok(ApiResponse.ok(enriched));
    }

    // GET /api/registrations/stats — admin only
    @GetMapping("/stats")
    public ResponseEntity<?> getStats(@AuthenticationPrincipal User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }
        long total     = registrationRepository.count();
        long confirmed = registrationRepository.countByStatus("confirmed");
        long cancelled = registrationRepository.countByStatus("cancelled");
        double revenue = registrationRepository.findAll().stream()
            .filter(r -> "confirmed".equals(r.getStatus()))
            .mapToDouble(Registration::getAmount).sum();

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
            "total", total, "confirmed", confirmed,
            "cancelled", cancelled, "totalRevenue", revenue
        )));
    }

    // POST /api/registrations
    @PostMapping
    public ResponseEntity<?> register(@Valid @RequestBody RegistrationRequest req,
                                       @AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authorized"));

        Event event = eventRepository.findById(req.getEventId()).orElse(null);
        if (event == null) return ResponseEntity.status(404).body(ApiResponse.error("Event not found"));

        if (registrationRepository.existsByUserIdAndEventId(user.getId(), req.getEventId())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("You are already registered for this event"));
        }

        // Check seat availability
        int booked = registrationRepository.findByEventIdAndStatus(req.getEventId(), "confirmed")
            .stream().mapToInt(Registration::getTicketCount).sum();
        int seatsLeft = event.getTotalSeats() - booked;

        if (seatsLeft <= 0) return ResponseEntity.badRequest().body(ApiResponse.error("Sorry, this event is fully booked"));
        if (req.getTicketCount() > seatsLeft) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Only " + seatsLeft + " seat(s) available"));
        }

        double totalAmount = event.getPrice() * req.getTicketCount();

        Registration reg = new Registration();
        reg.setEventId(req.getEventId());
        reg.setUserId(user.getId());
        reg.setStudentName(req.getStudentName());
        reg.setEmail(req.getEmail());
        reg.setPhone(req.getPhone());
        reg.setRollNumber(req.getRollNumber());
        reg.setDepartment(req.getDepartment());
        reg.setYear(req.getYear());
        reg.setTicketCount(req.getTicketCount());
        reg.setAmount(totalAmount);
        reg.setPaymentStatus(event.getPrice() == 0 ? "free" : "paid");
        reg.setStatus("confirmed");
        reg.setTicketId(generateTicketId());
        reg.setCreatedAt(LocalDateTime.now());

        Registration saved = registrationRepository.save(reg);

        // Send ticket email async
        emailService.sendTicketEmail(req.getStudentName(), req.getEmail(),
            saved.getTicketId(), event, totalAmount, req.getTicketCount());

        return ResponseEntity.status(201).body(ApiResponse.ok(enrichRegistration(saved)));
    }

    // PATCH /api/registrations/:id/cancel
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable String id,
                                     @RequestBody(required = false) Map<String, Object> body,
                                     @AuthenticationPrincipal User user) {
        if (user == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authorized"));

        Registration reg = registrationRepository.findById(id).orElse(null);
        if (reg == null) return ResponseEntity.status(404).body(ApiResponse.error("Registration not found"));

        if (!"admin".equals(user.getRole()) && !reg.getUserId().equals(user.getId())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Not authorized"));
        }

        int cancelCount = reg.getTicketCount();
        if (body != null && body.containsKey("cancelCount")) {
            cancelCount = Integer.parseInt(body.get("cancelCount").toString());
        }

        if (cancelCount <= 0) return ResponseEntity.badRequest().body(ApiResponse.error("Cancel count must be at least 1"));
        if (cancelCount > reg.getTicketCount()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("You only have " + reg.getTicketCount() + " ticket(s)"));
        }

        Event event = eventRepository.findById(reg.getEventId()).orElse(null);
        double pricePerTicket = event != null ? event.getPrice() : 0;

        String message;
        if (cancelCount == reg.getTicketCount()) {
            reg.setStatus("cancelled");
            reg.setTicketCount(0);
            reg.setAmount(0);
            message = "All tickets cancelled";
        } else {
            reg.setTicketCount(reg.getTicketCount() - cancelCount);
            reg.setAmount(reg.getTicketCount() * pricePerTicket);
            message = cancelCount + " ticket(s) cancelled. " + reg.getTicketCount() + " ticket(s) remaining.";
        }

        registrationRepository.save(reg);
        return ResponseEntity.ok(ApiResponse.ok(message, enrichRegistration(reg)));
    }

    // DELETE /api/registrations/:id — admin only
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id,
                                     @AuthenticationPrincipal User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }
        if (!registrationRepository.existsById(id)) {
            return ResponseEntity.status(404).body(ApiResponse.error("Registration not found"));
        }
        registrationRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Registration deleted", null));
    }

    // Helper: enrich registration with event details
    private Map<String, Object> enrichRegistration(Registration r) {
        Event ev = eventRepository.findById(r.getEventId()).orElse(null);

        // Build event map with both id and _id for frontend compatibility
        Object eventData;
        if (ev != null) {
            Map<String, Object> evMap = new java.util.HashMap<>();
            evMap.put("_id",         ev.getId());
            evMap.put("id",          ev.getId());
            evMap.put("title",       ev.getTitle());
            evMap.put("category",    ev.getCategory());
            evMap.put("date",        ev.getDate());
            evMap.put("time",        ev.getTime());
            evMap.put("endTime",     ev.getEndTime());
            evMap.put("venue",       ev.getVenue());
            evMap.put("price",       ev.getPrice());
            evMap.put("image",       ev.getImage());
            evMap.put("organizer",   ev.getOrganizer());
            eventData = evMap;
        } else {
            eventData = r.getEventId();
        }

        Map<String, Object> map = new java.util.HashMap<>();
        map.put("_id",           r.getId());
        map.put("id",            r.getId());
        map.put("eventId",       eventData);
        map.put("userId",        r.getUserId());
        map.put("studentName",   r.getStudentName());
        map.put("email",         r.getEmail());
        map.put("phone",         r.getPhone() != null ? r.getPhone() : "");
        map.put("rollNumber",    r.getRollNumber() != null ? r.getRollNumber() : "");
        map.put("department",    r.getDepartment() != null ? r.getDepartment() : "");
        map.put("year",          r.getYear() != null ? r.getYear() : "");
        map.put("ticketId",      r.getTicketId() != null ? r.getTicketId() : "");
        map.put("ticketCount",   r.getTicketCount());
        map.put("amount",        r.getAmount());
        map.put("paymentStatus", r.getPaymentStatus() != null ? r.getPaymentStatus() : "free");
        map.put("status",        r.getStatus() != null ? r.getStatus() : "confirmed");
        map.put("createdAt",     r.getCreatedAt());
        return map;
    }

    private String generateTicketId() {
        long count = registrationRepository.count() + 1;
        return String.format("TKT-%d-%04d", java.time.Year.now().getValue(), count);
    }
}
