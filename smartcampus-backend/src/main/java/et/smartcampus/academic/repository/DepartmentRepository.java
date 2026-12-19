package et.smartcampus.academic.repository;

import et.smartcampus.academic.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DepartmentRepository extends JpaRepository<Department, UUID> {
    List<Department> findByFacultyIdOrderByNameAsc(UUID facultyId);
}
