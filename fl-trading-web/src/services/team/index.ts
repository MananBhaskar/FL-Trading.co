// Team Service Factory - Mock vs Live Switching
import { ITeamService } from './team.service.interface';
import { teamMockService } from './team.mock';
import { teamLiveService } from './team.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const teamService: ITeamService = {
  getTeamData: (params) => (isMockMode() ? teamMockService.getTeamData(params) : teamLiveService.getTeamData(params)),
  getTeamMemberById: (id) => (isMockMode() ? teamMockService.getTeamMemberById(id) : teamLiveService.getTeamMemberById(id)),
  getTeamTree: () => (isMockMode() ? teamMockService.getTeamTree() : teamLiveService.getTeamTree()),
};

export * from './team.service.interface';
export { teamMockService, teamLiveService };
