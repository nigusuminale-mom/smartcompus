package et.smartcampus.academic.dto;

import java.util.UUID;

public final class AcademicDtos {
    private AcademicDtos() {}

    public record UniversityDto(UUID id, String name, String shortCode, String city, String region, String website) {}
    public record FacultyDto(UUID id, UUID universityId, String name, String code) {}
    public record DepartmentDto(UUID id, UUID facultyId, String name, String code) {}
    public record SkillDto(UUID id, String name, String category) {}
    public record InterestDto(UUID id, String name) {}
}
