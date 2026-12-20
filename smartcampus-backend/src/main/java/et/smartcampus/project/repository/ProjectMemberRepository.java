package et.smartcampus.project.repository;

import et.smartcampus.project.model.ApplicationStatus;
import et.smartcampus.project.model.ProjectMember;
import et.smartcampus.project.model.ProjectMemberId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ProjectMemberRepository
        extends JpaRepository<ProjectMember, ProjectMemberId> {

    Page<ProjectMember> findByIdProjectId(
            UUID projectId,
            Pageable pageable
    );

    Page<ProjectMember> findByIdProjectIdAndStatus(
            UUID projectId,
            ApplicationStatus status,
            Pageable pageable
    );

    Page<ProjectMember> findByIdUserId(
            UUID userId,
            Pageable pageable
    );

    boolean existsByIdProjectIdAndIdUserId(
            UUID projectId,
            UUID userId
    );

    long countByIdProjectIdAndStatus(
            UUID projectId,
            ApplicationStatus status
    );
}
