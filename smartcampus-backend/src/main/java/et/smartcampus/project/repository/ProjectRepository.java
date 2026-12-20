package et.smartcampus.project.repository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.Optional;
import et.smartcampus.project.model.Project;
import et.smartcampus.project.model.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface ProjectRepository
        extends JpaRepository<Project, UUID> 
        {
            @Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT p FROM Project p WHERE p.id = :id")
Optional<Project> findByIdForUpdate(@Param("id") UUID id);

    Page<Project> findByOwnerId(
            UUID ownerId,
            Pageable pageable
    );

    @Query("""
        SELECT p FROM Project p
        WHERE (:status IS NULL OR p.status = :status)
        AND (
            :q IS NULL
            OR LOWER(p.title) LIKE LOWER(CONCAT('%', :q, '%'))
            OR LOWER(p.summary) LIKE LOWER(CONCAT('%', :q, '%'))
            OR LOWER(p.requiredSkills) LIKE LOWER(CONCAT('%', :q, '%'))
            OR LOWER(p.neededRoles) LIKE LOWER(CONCAT('%', :q, '%'))
        )
        """)
    Page<Project> search(
            @Param("status") ProjectStatus status,
            @Param("q") String q,
            Pageable pageable
    );
}
