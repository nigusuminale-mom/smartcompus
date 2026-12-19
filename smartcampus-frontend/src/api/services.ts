import { api } from './client';
import type {
  ApiResponse,
  AuthResponse,
  ChatMessage,
  Community,
  CommunityType,
  ConnectionItem,
  Conversation,
  Department,
  Faculty,
  Interest,
  PageResponse,
  Post,
  PostCategory,
  PostComment,
  Skill,
  StudentProfile,
  University,
  UserSummary,
} from '../types';

export const authApi = {
  register: (payload: Record<string, unknown>) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', payload).then((r) => r.data.data),
  login: (payload: { email: string; password: string }) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', payload).then((r) => r.data.data),
  me: () => api.get<ApiResponse<UserSummary>>('/auth/me').then((r) => r.data.data),
  forgotPassword: (email: string) =>
    api.post<ApiResponse<void>>('/auth/forgot-password', { email }).then((r) => r.data),
};

export const academicApi = {
  universities: () => api.get<ApiResponse<University[]>>('/universities').then((r) => r.data.data),
  faculties: (universityId: string) =>
    api.get<ApiResponse<Faculty[]>>(`/universities/${universityId}/faculties`).then((r) => r.data.data),
  departments: (facultyId: string) =>
    api.get<ApiResponse<Department[]>>(`/faculties/${facultyId}/departments`).then((r) => r.data.data),
  skills: () => api.get<ApiResponse<Skill[]>>('/skills').then((r) => r.data.data),
  interests: () => api.get<ApiResponse<Interest[]>>('/interests').then((r) => r.data.data),
};

export const profileApi = {
  me: () => api.get<ApiResponse<StudentProfile>>('/profiles/me').then((r) => r.data.data),
  updateMe: (payload: Record<string, unknown>) =>
    api.put<ApiResponse<StudentProfile>>('/profiles/me', payload).then((r) => r.data.data),
  getById: (userId: string) =>
    api.get<ApiResponse<StudentProfile>>(`/profiles/${userId}`).then((r) => r.data.data),
  discover: (limit = 10) =>
    api.get<ApiResponse<StudentProfile[]>>('/profiles/discover', { params: { limit } }).then((r) => r.data.data),
  search: (params: Record<string, unknown>) =>
    api.get<ApiResponse<PageResponse<StudentProfile>>>('/profiles/search', { params }).then((r) => r.data.data),
};

export const networkApi = {
  connections: () => api.get<ApiResponse<ConnectionItem[]>>('/connections').then((r) => r.data.data),
  pending: () => api.get<ApiResponse<ConnectionItem[]>>('/connections/pending').then((r) => r.data.data),
  request: (targetUserId: string) =>
    api.post<ApiResponse<ConnectionItem>>(`/connections/request/${targetUserId}`).then((r) => r.data.data),
  accept: (connectionId: string) =>
    api.post<ApiResponse<ConnectionItem>>(`/connections/${connectionId}/accept`).then((r) => r.data.data),
  reject: (connectionId: string) =>
    api.post<ApiResponse<void>>(`/connections/${connectionId}/reject`).then((r) => r.data),
};

export const feedApi = {
  list: (params: { category?: PostCategory; communityId?: string; q?: string; page?: number }) =>
    api.get<ApiResponse<PageResponse<Post>>>('/posts', { params }).then((r) => r.data.data),
  bookmarks: (page = 0) =>
    api.get<ApiResponse<PageResponse<Post>>>('/posts/bookmarks', { params: { page } }).then((r) => r.data.data),
  create: (payload: { category: PostCategory; title?: string; content: string; communityId?: string }) =>
    api.post<ApiResponse<Post>>('/posts', payload).then((r) => r.data.data),
  react: (postId: string) =>
    api.post<ApiResponse<Post>>(`/posts/${postId}/react`).then((r) => r.data.data),
  bookmark: (postId: string) =>
    api.post<ApiResponse<{ saved: boolean }>>(`/posts/${postId}/bookmark`).then((r) => r.data.data),
  comments: (postId: string) =>
    api.get<ApiResponse<PostComment[]>>(`/posts/${postId}/comments`).then((r) => r.data.data),
  addComment: (postId: string, content: string) =>
    api.post<ApiResponse<PostComment>>(`/posts/${postId}/comments`, { content }).then((r) => r.data.data),
  report: (payload: { targetType: string; targetId: string; reason: string; details?: string }) =>
    api.post<ApiResponse<unknown>>('/reports', payload).then((r) => r.data),
};

export const communityApi = {
  list: (params?: { type?: CommunityType; q?: string; page?: number }) =>
    api.get<ApiResponse<PageResponse<Community>>>('/communities', { params }).then((r) => r.data.data),
  getBySlug: (slug: string) =>
    api.get<ApiResponse<Community>>(`/communities/${slug}`).then((r) => r.data.data),
  create: (payload: { name: string; type: CommunityType; description: string; rules?: string }) =>
    api.post<ApiResponse<Community>>('/communities', payload).then((r) => r.data.data),
  join: (id: string) => api.post<ApiResponse<void>>(`/communities/${id}/join`).then((r) => r.data),
  leave: (id: string) => api.post<ApiResponse<void>>(`/communities/${id}/leave`).then((r) => r.data),
};

export const messagingApi = {
  conversations: () => api.get<ApiResponse<Conversation[]>>('/conversations').then((r) => r.data.data),
  startDirect: (targetUserId: string) =>
    api.post<ApiResponse<Conversation>>(`/conversations/direct/${targetUserId}`).then((r) => r.data.data),
  messages: (conversationId: string) =>
    api.get<ApiResponse<PageResponse<ChatMessage>>>(`/conversations/${conversationId}/messages`).then((r) => r.data.data),
  send: (conversationId: string, content: string) =>
    api.post<ApiResponse<ChatMessage>>(`/conversations/${conversationId}/messages`, { content }).then((r) => r.data.data),
  markRead: (conversationId: string) =>
    api.post<ApiResponse<void>>(`/conversations/${conversationId}/read`).then((r) => r.data),
};

export const adminApi = {
  stats: () => api.get<ApiResponse<Record<string, number>>>('/admin/stats').then((r) => r.data.data),
  reports: () => api.get<ApiResponse<PageResponse<Record<string, unknown>>>>('/admin/reports').then((r) => r.data.data),
  resolveReport: (id: string, status: string, resolutionNote?: string) =>
    api.patch(`/admin/reports/${id}`, { status, resolutionNote }).then((r) => r.data),
  users: (q?: string) =>
    api.get<ApiResponse<PageResponse<Record<string, unknown>>>>('/admin/users', { params: { q } }).then((r) => r.data.data),
  suspendUser: (id: string, suspended: boolean, reason?: string) =>
    api.patch(`/admin/users/${id}/suspend`, { suspended, reason }).then((r) => r.data),
  verifyUser: (id: string, status: string) =>
    api.patch(`/admin/users/${id}/verify`, { status }).then((r) => r.data),
};
