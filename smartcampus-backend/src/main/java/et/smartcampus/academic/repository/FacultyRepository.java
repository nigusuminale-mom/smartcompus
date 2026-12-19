package et.smartcampus.academic.repository;

import et.smartcampus.academic.model.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FacultyRepository extends JpaRepository<Faculty, UUID> {
    List<Faculty> findByUniversityIdOrderByNameAsc(UUID universityId);
}
