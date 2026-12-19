package et.smartcampus.academic.repository;

import et.smartcampus.academic.model.Interest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface InterestRepository extends JpaRepository<Interest, UUID> {
    List<Interest> findAllByOrderByNameAsc();
}
