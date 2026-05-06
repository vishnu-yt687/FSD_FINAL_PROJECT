package com.eventhub.repository;

import com.eventhub.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findByRollNumber(String rollNumber);
    boolean existsByEmail(String email);
    boolean existsByRollNumber(String rollNumber);
    java.util.List<User> findByRole(String role);
    java.util.List<User> findByRoleAndDepartment(String role, String department);
    java.util.List<User> findByRoleAndYear(String role, String year);
    java.util.List<User> findByRoleAndDepartmentAndYear(String role, String department, String year);
}
