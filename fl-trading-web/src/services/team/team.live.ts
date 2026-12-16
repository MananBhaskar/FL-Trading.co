// Team & Genealogy Live Service
import { ITeamService } from './team.service.interface';
import { TeamListResponse, TeamMemberNode, TeamTreeResponse } from '@/types/team';
import { apiClient } from '../apiClient';

class TeamLiveService implements ITeamService {
  async getTeamData(params?: { generation?: number | string; status?: string; search?: string }): Promise<TeamListResponse> {
    const query = new URLSearchParams();
    if (params?.generation && params.generation !== 'All' && params.generation !== 'ALL') {
      query.append('generation', String(params.generation));
    }
    if (params?.status && params.status !== 'ALL') {
      query.append('status', params.status);
    }
    if (params?.search) {
      query.append('search', params.search);
    }

    const qs = query.toString();
    const endpoint = `/api/member/team${qs ? `?${qs}` : ''}`;
    return apiClient.get<TeamListResponse>(endpoint);
  }

  async getTeamMemberById(id: string): Promise<{ success: boolean; data?: TeamMemberNode; error?: string }> {
    return apiClient.get<{ success: boolean; data?: TeamMemberNode; error?: string }>(`/api/member/team/${id}`);
  }

  async getTeamTree(): Promise<TeamTreeResponse> {
    return apiClient.get<TeamTreeResponse>('/api/member/team/tree');
  }
}

export const teamLiveService = new TeamLiveService();
