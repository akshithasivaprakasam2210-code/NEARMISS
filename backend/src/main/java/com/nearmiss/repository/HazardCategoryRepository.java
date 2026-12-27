package com.nearmiss.repository;

import com.nearmiss.model.HazardCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface HazardCategoryRepository extends JpaRepository<HazardCategory, Long> {
    List<HazardCategory> findByIsActiveTrueOrderByNameAsc();
    Optional<HazardCategory> findByNameIgnoreCase(String name);
}
