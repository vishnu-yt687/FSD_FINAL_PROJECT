package com.eventhub.config;

import com.eventhub.model.Event;
import com.eventhub.model.Registration;
import com.eventhub.model.User;
import com.eventhub.repository.EventRepository;
import com.eventhub.repository.RegistrationRepository;
import com.eventhub.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Autowired private UserRepository userRepository;
    @Autowired private EventRepository eventRepository;
    @Autowired private RegistrationRepository registrationRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Only seed if no users exist
        if (userRepository.count() > 0) {
            log.info("✅ Database already has data — skipping seed");
            return;
        }

        log.info("🌱 Seeding database...");

        // Admin users
        User admin1 = new User();
        admin1.setName("Dr. Priya Sharma");
        admin1.setEmail("admin@dept.edu");
        admin1.setPassword(passwordEncoder.encode("admin123"));
        admin1.setRole("admin");
        admin1.setDepartment("Computer Science");
        admin1.setPhone("9000000001");
        admin1.setAvatar("PS");

        User admin2 = new User();
        admin2.setName("Prof. Rajesh Kumar");
        admin2.setEmail("hod@dept.edu");
        admin2.setPassword(passwordEncoder.encode("hod123"));
        admin2.setRole("admin");
        admin2.setDepartment("Computer Science");
        admin2.setPhone("9000000002");
        admin2.setAvatar("RK");

        List<User> admins = userRepository.saveAll(List.of(admin1, admin2));

        // Demo student
        User student = new User();
        student.setName("Arjun Mehta");
        student.setEmail("arjun.mehta@student.edu");
        student.setPassword(passwordEncoder.encode("student123"));
        student.setRole("student");
        student.setRollNumber("CS21001");
        student.setDepartment("Computer Science");
        student.setYear("3rd Year");
        student.setPhone("9876543210");
        student.setAvatar("AM");
        userRepository.save(student);

        // Events
        List<Event> events = eventRepository.saveAll(createEvents(admins.get(0).getId()));
        log.info("🎪 Created {} events", events.size());

        // Sample registration
        Registration reg = new Registration();
        reg.setEventId(events.get(0).getId());
        reg.setUserId(student.getId());
        reg.setStudentName(student.getName());
        reg.setEmail(student.getEmail());
        reg.setPhone(student.getPhone());
        reg.setRollNumber(student.getRollNumber());
        reg.setDepartment(student.getDepartment());
        reg.setYear(student.getYear());
        reg.setTicketCount(1);
        reg.setAmount(events.get(0).getPrice());
        reg.setPaymentStatus("free");
        reg.setStatus("confirmed");
        reg.setTicketId("TKT-2026-0001");
        reg.setCreatedAt(LocalDateTime.now());
        registrationRepository.save(reg);

        log.info("✅ Seed complete!");
        log.info("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        log.info("  Admin:   admin@dept.edu / admin123");
        log.info("  Admin:   hod@dept.edu   / hod123");
        log.info("  Student: arjun.mehta@student.edu / student123");
        log.info("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    }

    private List<Event> createEvents(String adminId) {
        return List.of(
            event("TechFest 2026 – National Technical Symposium",
                "A grand national-level technical symposium featuring paper presentations, hackathons, coding contests, robotics, and more.",
                "Technical Fest", "2026-06-15", "09:00", "18:00",
                "Main Auditorium & Labs, Block A", 300, 0, "techfest",
                "CSE Department", List.of("hackathon","coding","robotics"), adminId),
            event("AI & Machine Learning Seminar",
                "An in-depth seminar on the latest advancements in AI and ML, featuring industry experts and live demos.",
                "Seminar", "2026-05-20", "10:00", "13:00",
                "Seminar Hall, Block B", 150, 0, "ai",
                "AI Research Club", List.of("AI","ML","deep learning"), adminId),
            event("CodeSprint – 24-Hour Hackathon",
                "Build innovative solutions in 24 hours! Form teams of 2-4. Prizes worth ₹50,000.",
                "Hackathon", "2026-05-25", "08:00", "08:00",
                "Innovation Lab, Block C", 200, 100, "hackathon",
                "Coding Club", List.of("hackathon","prizes","team event"), adminId),
            event("Web Development Workshop",
                "Hands-on workshop covering React, Node.js, and MongoDB. Certificates provided.",
                "Workshop", "2026-05-18", "09:30", "16:30",
                "Computer Lab 1 & 2, Block A", 60, 200, "workshop",
                "Web Dev Society", List.of("React","Node.js","MongoDB","certificate"), adminId),
            event("Annual Cultural Night – Spectrum 2026",
                "A vibrant evening of music, dance, drama, and art.",
                "Cultural", "2026-06-20", "17:00", "22:00",
                "Open Air Theatre", 500, 50, "cultural",
                "Cultural Committee", List.of("music","dance","drama"), adminId),
            event("Cybersecurity Awareness Talk",
                "Learn about ethical hacking, data privacy, and online safety.",
                "Seminar", "2026-05-10", "11:00", "13:00",
                "Seminar Hall, Block B", 120, 0, "cyber",
                "Cybersecurity Club", List.of("cybersecurity","ethical hacking"), adminId),
            event("Cloud Computing & DevOps Bootcamp",
                "Intensive bootcamp on AWS, Docker, Kubernetes and CI/CD pipelines.",
                "Workshop", "2026-06-05", "09:00", "17:00",
                "Server Room Lab, Block D", 40, 350, "workshop",
                "Cloud Computing Club", List.of("AWS","Docker","Kubernetes","DevOps"), adminId),
            event("Data Science & Analytics Workshop",
                "Learn Python for data analysis and build your first ML model.",
                "Workshop", "2026-06-10", "10:00", "16:00",
                "Computer Lab 3, Block A", 50, 150, "ai",
                "Data Science Society", List.of("Python","data analysis","ML"), adminId),
            event("Startup Pitch Competition – IdeaLaunch 2026",
                "Pitch your startup idea to investors. Top 3 teams win seed funding up to ₹1,00,000.",
                "Technical Fest", "2026-07-01", "10:00", "17:00",
                "Main Auditorium, Block A", 100, 200, "techfest",
                "Entrepreneurship Cell", List.of("startup","pitch","funding"), adminId),
            event("Blockchain & Web3 Seminar",
                "Explore blockchain, smart contracts, DeFi, and NFTs with industry speakers.",
                "Seminar", "2026-06-18", "11:00", "14:00",
                "Seminar Hall, Block B", 130, 0, "cyber",
                "Blockchain Club", List.of("blockchain","Web3","DeFi"), adminId),
            event("Robotics & IoT Exhibition",
                "Showcase your robotics and IoT projects. Best project wins ₹25,000.",
                "Technical Fest", "2026-07-10", "10:00", "16:00",
                "Electronics Lab, Block E", 80, 100, "techfest",
                "Robotics Club", List.of("robotics","IoT","exhibition"), adminId),
            event("Mental Health & Wellness Talk",
                "Candid conversation about student mental health and stress management.",
                "Seminar", "2026-05-15", "15:00", "17:00",
                "Seminar Hall, Block B", 200, 0, "default",
                "Student Welfare Committee", List.of("mental health","wellness"), adminId),
            event("Photography & Videography Contest",
                "Capture campus life! Categories: Nature, Architecture, People, Abstract.",
                "Cultural", "2026-06-25", "09:00", "17:00",
                "Campus Wide", 150, 50, "cultural",
                "Photography Club", List.of("photography","videography","contest"), adminId),
            event("Inter-Department Debate Competition",
                "Annual debate on technology and society topics.",
                "Cultural", "2026-05-28", "14:00", "18:00",
                "Conference Hall, Admin Block", 200, 0, "cultural",
                "Literary Club", List.of("debate","public speaking"), adminId),
            event("Open Mic Night – Voices Unleashed",
                "Poetry, stand-up comedy, music, and storytelling. Refreshments provided.",
                "Cultural", "2026-06-30", "18:00", "21:00",
                "Open Air Theatre", 300, 30, "cultural",
                "Cultural Committee", List.of("open mic","poetry","comedy","music"), adminId)
        );
    }

    private Event event(String title, String desc, String category,
                         String date, String time, String endTime,
                         String venue, int seats, double price, String image,
                         String organizer, List<String> tags, String adminId) {
        Event e = new Event();
        e.setTitle(title);
        e.setDescription(desc);
        e.setCategory(category);
        e.setDate(date);
        e.setTime(time);
        e.setEndTime(endTime);
        e.setVenue(venue);
        e.setTotalSeats(seats);
        e.setPrice(price);
        e.setImage(image);
        e.setOrganizer(organizer);
        e.setTags(tags);
        e.setStatus("upcoming");
        e.setCreatedBy(adminId);
        e.setCreatedAt(LocalDateTime.now());
        return e;
    }
}
