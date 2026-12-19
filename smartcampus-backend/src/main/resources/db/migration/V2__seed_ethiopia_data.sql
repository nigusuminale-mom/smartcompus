-- Seed Roles
INSERT INTO roles (id, name, description) VALUES
('11111111-1111-1111-1111-111111111101', 'STUDENT', 'Undergraduate or graduate university student'),
('11111111-1111-1111-1111-111111111102', 'SENIOR_STUDENT', 'Experienced senior student (Year 3+)'),
('11111111-1111-1111-1111-111111111103', 'PROFESSIONAL', 'Graduate or industry professional'),
('11111111-1111-1111-1111-111111111104', 'TUTOR', 'Verified academic tutor or mentor'),
('11111111-1111-1111-1111-111111111105', 'INSTITUTION', 'University, college, or training center'),
('11111111-1111-1111-1111-111111111106', 'EMPLOYER', 'Employer or startup recruiter'),
('11111111-1111-1111-1111-111111111107', 'MODERATOR', 'Community and content moderator'),
('11111111-1111-1111-1111-111111111108', 'ADMIN', 'Platform administrator');

-- Seed Ethiopian Universities (starting with Bahir Dar University)
INSERT INTO universities (id, name, short_code, city, region, website, active) VALUES
('22222222-2222-2222-2222-222222222201', 'Bahir Dar University', 'BDU', 'Bahir Dar', 'Amhara', 'https://www.bdu.edu.et', TRUE),
('22222222-2222-2222-2222-222222222202', 'Addis Ababa University', 'AAU', 'Addis Ababa', 'Addis Ababa', 'https://www.aau.edu.et', TRUE),
('22222222-2222-2222-2222-222222222203', 'University of Gondar', 'UoG', 'Gondar', 'Amhara', 'https://www.uog.edu.et', TRUE),
('22222222-2222-2222-2222-222222222204', 'Addis Ababa Science and Technology University', 'AASTU', 'Addis Ababa', 'Addis Ababa', 'https://www.aastu.edu.et', TRUE),
('22222222-2222-2222-2222-222222222205', 'Jimma University', 'JU', 'Jimma', 'Oromia', 'https://www.ju.edu.et', TRUE),
('22222222-2222-2222-2222-222222222206', 'Hawassa University', 'HU', 'Hawassa', 'Sidama', 'https://www.hu.edu.et', TRUE),
('22222222-2222-2222-2222-222222222207', 'Mekelle University', 'MU', 'Mekelle', 'Tigray', 'https://www.mu.edu.et', TRUE),
('22222222-2222-2222-2222-222222222208', 'Wolkite University', 'WKU', 'Wolkite', 'Central Ethiopia', 'https://www.wku.edu.et', TRUE);

-- Seed Faculties
INSERT INTO faculties (id, university_id, name, code) VALUES
('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', 'Bahir Dar Institute of Technology (BiT)', 'BiT'),
('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222201', 'Faculty of Computing', 'FC'),
('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222202', 'Addis Ababa Institute of Technology (AAiT)', 'AAiT'),
('33333333-3333-3333-3333-333333333304', '22222222-2222-2222-2222-222222222202', 'College of Natural and Computational Sciences', 'CNCS'),
('33333333-3333-3333-3333-333333333305', '22222222-2222-2222-2222-222222222203', 'Institute of Technology', 'IoT-UoG'),
('33333333-3333-3333-3333-333333333306', '22222222-2222-2222-2222-222222222204', 'College of Electrical and Mechanical Engineering', 'CEME');

-- Seed Departments
INSERT INTO departments (id, faculty_id, name, code) VALUES
('44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333302', 'Information Technology', 'IT'),
('44444444-4444-4444-4444-444444444402', '33333333-3333-3333-3333-333333333302', 'Computer Science', 'CS'),
('44444444-4444-4444-4444-444444444403', '33333333-3333-3333-3333-333333333302', 'Software Engineering', 'SE'),
('44444444-4444-4444-4444-444444444404', '33333333-3333-3333-3333-333333333301', 'Computer Engineering', 'CE'),
('44444444-4444-4444-4444-444444444405', '33333333-3333-3333-3333-333333333302', 'Cybersecurity', 'CYBER'),
('44444444-4444-4444-4444-444444444406', '33333333-3333-3333-3333-333333333303', 'Software Engineering', 'SE-AAU'),
('44444444-4444-4444-4444-444444444407', '33333333-3333-3333-3333-333333333304', 'Computer Science', 'CS-AAU'),
('44444444-4444-4444-4444-444444444408', '33333333-3333-3333-3333-333333333305', 'Information Technology', 'IT-UoG'),
('44444444-4444-4444-4444-444444444409', '33333333-3333-3333-3333-333333333306', 'Computer Engineering', 'CE-AASTU');

-- Seed Skills
INSERT INTO skills (id, name, category) VALUES
('55555555-5555-5555-5555-555555555501', 'Java', 'Programming'),
('55555555-5555-5555-5555-555555555502', 'Spring Boot', 'Backend'),
('55555555-5555-5555-5555-555555555503', 'React', 'Frontend'),
('55555555-5555-5555-5555-555555555504', 'TypeScript', 'Frontend'),
('55555555-5555-5555-5555-555555555505', 'Python', 'Programming'),
('55555555-5555-5555-5555-555555555506', 'Cybersecurity', 'Security'),
('55555555-5555-5555-5555-555555555507', 'Networking', 'Infrastructure'),
('55555555-5555-5555-5555-555555555508', 'PostgreSQL', 'Database'),
('55555555-5555-5555-5555-555555555509', 'Machine Learning', 'AI'),
('55555555-5555-5555-5555-555555555510', 'UI/UX Design', 'Design'),
('55555555-5555-5555-5555-555555555511', 'C++', 'Programming'),
('55555555-5555-5555-5555-555555555512', 'Docker', 'DevOps');

-- Seed Interests
INSERT INTO interests (id, name) VALUES
('66666666-6666-6666-6666-666666666601', 'Artificial Intelligence'),
('66666666-6666-6666-6666-666666666602', 'Cybersecurity & Ethical Hacking'),
('66666666-6666-6666-6666-666666666603', 'Full-Stack Web Development'),
('66666666-6666-6666-6666-666666666604', 'Tech Startups & Entrepreneurship'),
('66666666-6666-6666-6666-666666666605', 'Competitive Programming'),
('66666666-6666-6666-6666-666666666606', 'Cloud & DevOps'),
('66666666-6666-6666-6666-666666666607', 'Embedded Systems & IoT'),
('66666666-6666-6666-6666-666666666608', 'Open Source');
