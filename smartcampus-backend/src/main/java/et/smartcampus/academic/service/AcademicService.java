package et.smartcampus.academic.service;

import et.smartcampus.academic.dto.AcademicDtos.*;
import et.smartcampus.academic.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AcademicService {
    private final UniversityRepository universityRepository;
    private final FacultyRepository facultyRepository;
    private final DepartmentRepository departmentRepository;
    private final SkillRepository skillRepository;
    private final InterestRepository interestRepository;

    public List<UniversityDto> getAllUniversities() {
        return universityRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(u -> new UniversityDto(u.getId(), u.getName(), u.getShortCode(), u.getCity(), u.getRegion(), u.getWebsite()))
                .toList();
    }

    public List<FacultyDto> getFacultiesByUniversity(UUID universityId) {
        return facultyRepository.findByUniversityIdOrderByNameAsc(universityId).stream()
                .map(f -> new FacultyDto(f.getId(), f.getUniversity().getId(), f.getName(), f.getCode()))
                .toList();
    }

    public List<DepartmentDto> getDepartmentsByFaculty(UUID facultyId) {
        return departmentRepository.findByFacultyIdOrderByNameAsc(facultyId).stream()
                .map(d -> new DepartmentDto(d.getId(), d.getFaculty().getId(), d.getName(), d.getCode()))
                .toList();
    }

    public List<SkillDto> getAllSkills() {
        return skillRepository.findAllByOrderByNameAsc().stream()
                .map(s -> new SkillDto(s.getId(), s.getName(), s.getCategory()))
                .toList();
    }

    public List<InterestDto> getAllInterests() {
        return interestRepository.findAllByOrderByNameAsc().stream()
                .map(i -> new InterestDto(i.getId(), i.getName()))
                .toList();
    }
}
