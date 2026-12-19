export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserSummary;
}

export interface University {
  id: string;
  name: string;
  shortCode: string;
  city: string;
  region: string;
  website?: string;
}

export interface Faculty {
  id: string;
  universityId: string;
  name: string;
  code: string;
}

export interface Department {
  id: string;
  facultyId: string;
  name: string;
  code: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}

export interface Interest {
  id: string;
  name: string;
}

export interface StudentProfile {
  userId: string;
  fullName: string;
  email?: string;
  avatarUrl?: string;
  universityId?: string;
  universityName?: string;
  universityShortCode?: string;
  facultyId?: string;
  facultyName?: string;
  departmentId?: string;
  departmentName?: string;
  academicYear: number;
  bio?: string;
  coursesStudying?: string;
  experienceSummary?: string;
  languages?: string;
  mentoringAvailable: boolean;
  connectionCount: number;
  reputationPoints: number;
  verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED';
  visibility: 'PUBLIC' | 'UNIVERSITY_ONLY' | 'CONNECTIONS_ONLY';
  roles: string[];
  skills: string[];
  interests: string[];
  matchScore?: number;
  matchReason?: string;
}

export type PostCategory =
  | 'ACADEMIC_QUESTION'
  | 'UNIVERSITY_LIFE'
  | 'PROGRAMMING'
  | 'CYBERSECURITY'
  | 'ARTIFICIAL_INTELLIGENCE'
  | 'CAREER'
  | 'INTERNSHIP'
  | 'SCHOLARSHIP'
  | 'STARTUP_IDEAS'
  | 'GENERAL_DISCUSSION';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorUniversity?: string;
  authorDepartment?: string;
  authorAcademicYear?: number;
  communityId?: string;
  communityName?: string;
  category: PostCategory;
  title?: string;
  content: string;
  mediaUrl?: string;
  reactionCount: number;
  commentCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  createdAt: string;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  parentCommentId?: string;
  content: string;
  createdAt: string;
}

export interface ConnectionItem {
  connectionId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  otherUser: StudentProfile;
  incoming: boolean;
  createdAt: string;
}

export type CommunityType = 'UNIVERSITY' | 'DEPARTMENT' | 'ACADEMIC_YEAR' | 'COURSE' | 'SKILL' | 'INTEREST';

export interface Community {
  id: string;
  name: string;
  slug: string;
  type: CommunityType;
  description: string;
  rules?: string;
  universityName?: string;
  departmentName?: string;
  memberCount: number;
  joined: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  group: boolean;
  title: string;
  otherUserId?: string;
  otherUserName?: string;
  lastMessage?: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  attachmentUrl?: string;
  read: boolean;
  createdAt: string;
}
