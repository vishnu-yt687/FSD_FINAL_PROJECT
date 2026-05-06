package com.eventhub.repository;

import com.eventhub.model.Event;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface EventRepository extends MongoRepository<Event, String> {
    List<Event> findByCategory(String category);
    List<Event> findByStatus(String status);
    List<Event> findByTitleContainingIgnoreCase(String title);
    List<Event> findByCategoryAndStatus(String category, String status);
}
