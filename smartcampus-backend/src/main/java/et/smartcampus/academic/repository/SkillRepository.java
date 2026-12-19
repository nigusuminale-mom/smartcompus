package et.smartcampus.academic.repository;

import et.smartcampus.academic.model.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SkillRepository extends JpaRepository<Skill, UUID> {
    List<Skill> findAllByOrderByNameAsc();
}
