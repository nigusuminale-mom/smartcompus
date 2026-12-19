package et.smartcampus.academic.repository;

import et.smartcampus.academic.model.University;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface UniversityRepository extends JpaRepository<University, UUID> {
    List<University> findByActiveTrueOrderByNameAsc();
    boolean existsByShortCodeIgnoreCase(String shortCode);
}
