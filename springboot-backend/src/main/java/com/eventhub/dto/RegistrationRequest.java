package com.eventhub.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class RegistrationRequest {
    @NotBlank(message = "Event ID is required")
    private String eventId;
    @NotBlank(message = "Name is required")
    private String studentName;
    @NotBlank @Email(message = "Valid email is required")
    private String email;
    @NotBlank(message = "Phone is required")
    private String phone;
    @NotBlank(message = "Roll number is required")
    private String rollNumber;
    @NotBlank(message = "Department is required")
    private String department;
    @NotBlank(message = "Year is required")
    private String year;
    @Min(value = 1, message = "Ticket count must be at least 1")
    @Max(value = 5, message = "Maximum 5 tickets per booking")
    private int ticketCount = 1;

    public String getEventId() { return eventId; }
    public void setEventId(String eventId) { this.eventId = eventId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String rollNumber) { this.rollNumber = rollNumber; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getYear() { return year; }
    public void setYear(String year) { this.year = year; }
    public int getTicketCount() { return ticketCount; }
    public void setTicketCount(int ticketCount) { this.ticketCount = ticketCount; }
}
