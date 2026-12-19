package et.smartcampus.academic.controller;

import et.smartcampus.academic.dto.AcademicDtos.*;
import et.smartcampus.academic.service.AcademicService;
import et.smartcampus.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class AcademicController {
    private final AcademicService academicService;

    @GetMapping("/universities")
    public ApiResponse<List<UniversityDto>> getUniversities() {
        return ApiResponse.ok(academicService.getAllUniversities());
    }

    @GetMapping("/universities/{universityId}/faculties")
    public ApiResponse<List<FacultyDto>> getFaculties(@PathVariable UUID universityId) {
        return ApiResponse.ok(academicService.getFacultiesByUniversity(universityId));
    }

    @GetMapping("/faculties/{facultyId}/departments")
    public ApiResponse<List<DepartmentDto>> getDepartments(@PathVariable UUID facultyId) {
        return ApiResponse.ok(academicService.getDepartmentsByFaculty(facultyId));
    }

    @GetMapping("/skills")
    public ApiResponse<List<SkillDto>> getSkills() {
        return ApiResponse.ok(academicService.getAllSkills());
    }

    @GetMapping("/interests")
    public ApiResponse<List<InterestDto>> getInterests() {
        return ApiResponse.ok(academicService.getAllInterests());
    }
}
