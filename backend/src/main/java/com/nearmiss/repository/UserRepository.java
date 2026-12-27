package com.nearmiss.repository;

import com.nearmiss.model.User;
import com.nearmiss.model.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRole(Role role);
    List<User> findAllByOrderByCreatedAtDesc();
    long countByRole(Role role);
}
