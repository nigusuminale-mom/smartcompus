package et.smartcampus.profile.repository;

import et.smartcampus.profile.model.StudentProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, UUID> {
    Optional<StudentProfile> findByUserId(UUID userId);

    @Query("""
        SELECT sp FROM StudentProfile sp
        JOIN FETCH sp.user u
        LEFT JOIN FETCH sp.university uni
        LEFT JOIN FETCH sp.department dept
        WHERE u.active = true AND u.suspended = false AND u.id <> :excludeUserId
    """)
    List<StudentProfile> findAllActiveCandidates(@Param("excludeUserId") UUID excludeUserId);

    @Query("""
        SELECT sp FROM StudentProfile sp
        JOIN sp.user u
        WHERE u.active = true AND u.suspended = false
          AND (:universityId IS NULL OR sp.university.id = :universityId)
          AND (:departmentId IS NULL OR sp.department.id = :departmentId)
          AND (:minYear IS NULL OR sp.academicYear >= :minYear)
          AND (:mentoringOnly = false OR sp.mentoringAvailable = true)
          AND (:q IS NULL OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(COALESCE(sp.bio, '')) LIKE LOWER(CONCAT('%', :q, '%')))
    """)
    Page<StudentProfile> searchProfiles(
            @Param("universityId") UUID universityId,
            @Param("departmentId") UUID departmentId,
            @Param("minYear") Integer minYear,
            @Param("mentoringOnly") boolean mentoringOnly,
            @Param("q") String q,
            Pageable pageable);
}
