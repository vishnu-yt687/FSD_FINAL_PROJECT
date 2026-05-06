# 🎟️ EventHub — Department Event Ticket Booking System

A full-stack web application for booking tickets to internal department events.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React JS 18, React Router, Context API, CSS3 |
| Backend | Spring Boot 3.2, Spring Security, Spring Data MongoDB |
| Database | MongoDB |
| Auth | JWT (JSON Web Tokens) |
| Email | JavaMailSender (Gmail SMTP) |

## Project Structure

```
event-ticket-booking/
├── src/                        ← React frontend
│   ├── context/                ← AuthContext, DataContext
│   ├── services/api.js         ← All API calls
│   ├── components/             ← Navbar, EventCard
│   └── pages/
│       ├── student/            ← Dashboard, Events, Payment, Tickets
│       └── admin/              ← Dashboard, Events, Registrations, Students
│
└── springboot-backend/         ← Spring Boot backend
    └── src/main/java/com/eventhub/
        ├── controller/         ← REST controllers
        ├── model/              ← MongoDB documents
        ├── repository/         ← Spring Data repositories
        ├── security/           ← JWT filter, Security config
        ├── service/            ← Email service
        ├── dto/                ← Request/Response DTOs
        └── config/             ← DataSeeder, AsyncConfig
```

## How to Run

### Prerequisites
- Java 17+
- Maven 3.6+
- MongoDB (running on localhost:27017)
- Node.js 16+

### 1. Start MongoDB
MongoDB runs as a Windows Service automatically.

### 2. Start Spring Boot Backend
```cmd
cd springboot-backend
mvn spring-boot:run
```
Runs on **http://localhost:5000**
Database is seeded automatically on first run.

### 3. Start React Frontend
```cmd
cd event-ticket-booking
npm start
```
Opens **http://localhost:3000**

## Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@dept.edu | admin123 |
| Admin | hod@dept.edu | hod123 |
| Student | arjun.mehta@student.edu | student123 |

## Email Setup (Optional)
Edit `springboot-backend/src/main/resources/application.properties`:
```properties
spring.mail.username=your_gmail@gmail.com
spring.mail.password=your_app_password
```
Generate App Password at: https://myaccount.google.com/apppasswords
