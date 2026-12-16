// Team & Genealogy Service Interface
import { TeamListResponse, TeamMemberNode, TeamTreeResponse } from '@/types/team';

export interface ITeamService {
  getTeamData(params?: { generation?: number | string; status?: string; search?: string }): Promise<TeamListResponse>;
  getTeamMemberById(id: string): Promise<{ success: boolean; data?: TeamMemberNode; error?: string }>;
  getTeamTree(): Promise<TeamTreeResponse>;
}
