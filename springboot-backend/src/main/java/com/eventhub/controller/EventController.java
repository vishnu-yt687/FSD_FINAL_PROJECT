package com.eventhub.controller;

import com.eventhub.dto.ApiResponse;
import com.eventhub.model.Event;
import com.eventhub.model.Registration;
import com.eventhub.model.User;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.RegistrationRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired private EventRepository eventRepository;
    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private MongoTemplate mongoTemplate;

    // GET /api/events
    @GetMapping
    public ResponseEntity<?> getEvents(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false, defaultValue = "false") String showAll) {

        List<Event> events = eventRepository.findAll();

        // Filter
        events = events.stream()
            .filter(e -> category == null || category.equals("All") || category.equals(e.getCategory()))
            .filter(e -> search == null || e.getTitle().toLowerCase().contains(search.toLowerCase()))
            .filter(e -> {
                if ("true".equals(showAll)) return true;
                // Hide expired events for students
                try {
                    String endTime = e.getEndTime() != null ? e.getEndTime() : "23:59";
                    java.time.LocalDateTime eventEnd = java.time.LocalDateTime.parse(
                        e.getDate() + "T" + endTime + ":00"
                    );
                    return eventEnd.isAfter(java.time.LocalDateTime.now());
                } catch (Exception ex) {
                    return true;
                }
            })
            .sorted((a, b) -> a.getDate().compareTo(b.getDate()))
            .toList();

        // Attach seat counts
        List<Event> result = events.stream().map(ev -> {
            int booked = getBookedSeats(ev.getId());
            ev.setRegisteredCount(booked);
            ev.setSeatsLeft(ev.getTotalSeats() - booked);
            return ev;
        }).toList();

        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    // GET /api/events/:id
    @GetMapping("/{id}")
    public ResponseEntity<?> getEvent(@PathVariable String id) {
        return eventRepository.findById(id).map(ev -> {
            int booked = getBookedSeats(ev.getId());
            ev.setRegisteredCount(booked);
            ev.setSeatsLeft(ev.getTotalSeats() - booked);
            return ResponseEntity.ok(ApiResponse.ok(ev));
        }).orElse(ResponseEntity.status(404).body(ApiResponse.error("Event not found")));
    }

    // POST /api/events — admin only
    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody Event event,
                                          @AuthenticationPrincipal User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }
        event.setCreatedBy(user.getId());
        event.setCreatedAt(LocalDateTime.now());
        Event saved = eventRepository.save(event);
        return ResponseEntity.status(201).body(ApiResponse.ok(saved));
    }

    // PUT /api/events/:id — admin only
    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(@PathVariable String id,
                                          @RequestBody Event updates,
                                          @AuthenticationPrincipal User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }
        return eventRepository.findById(id).map(ev -> {
            if (updates.getTitle()       != null) ev.setTitle(updates.getTitle());
            if (updates.getDescription() != null) ev.setDescription(updates.getDescription());
            if (updates.getCategory()    != null) ev.setCategory(updates.getCategory());
            if (updates.getDate()        != null) ev.setDate(updates.getDate());
            if (updates.getTime()        != null) ev.setTime(updates.getTime());
            if (updates.getEndTime()     != null) ev.setEndTime(updates.getEndTime());
            if (updates.getVenue()       != null) ev.setVenue(updates.getVenue());
            if (updates.getTotalSeats()  > 0)     ev.setTotalSeats(updates.getTotalSeats());
            if (updates.getPrice()       >= 0)    ev.setPrice(updates.getPrice());
            if (updates.getImage()       != null) ev.setImage(updates.getImage());
            if (updates.getOrganizer()   != null) ev.setOrganizer(updates.getOrganizer());
            if (updates.getTags()        != null) ev.setTags(updates.getTags());
            if (updates.getStatus()      != null) ev.setStatus(updates.getStatus());
            return ResponseEntity.ok(ApiResponse.ok(eventRepository.save(ev)));
        }).orElse(ResponseEntity.status(404).body(ApiResponse.error("Event not found")));
    }

    // DELETE /api/events/:id — admin only
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable String id,
                                          @AuthenticationPrincipal User user) {
        if (user == null || !"admin".equals(user.getRole())) {
            return ResponseEntity.status(403).body(ApiResponse.error("Admins only"));
        }
        if (!eventRepository.existsById(id)) {
            return ResponseEntity.status(404).body(ApiResponse.error("Event not found"));
        }
        eventRepository.deleteById(id);
        // Remove all registrations for this event
        registrationRepository.findByEventId(id).forEach(r ->
            registrationRepository.deleteById(r.getId()));
        return ResponseEntity.ok(ApiResponse.ok("Event and its registrations deleted", null));
    }

    // Helper: sum ticketCount for confirmed registrations
    private int getBookedSeats(String eventId) {
        return registrationRepository.findByEventIdAndStatus(eventId, "confirmed")
            .stream().mapToInt(r -> r.getTicketCount()).sum();
    }
}
