package com.eventhub.repository;

import com.eventhub.model.Registration;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RegistrationRepository extends MongoRepository<Registration, String> {
    List<Registration> findByUserId(String userId);
    List<Registration> findByEventId(String eventId);
    List<Registration> findByEventIdAndStatus(String eventId, String status);
    List<Registration> findByUserIdAndStatus(String userId, String status);
    Optional<Registration> findByUserIdAndEventId(String userId, String eventId);
    boolean existsByUserIdAndEventId(String userId, String eventId);
    long countByEventIdAndStatus(String eventId, String status);
    long countByStatus(String status);
}
