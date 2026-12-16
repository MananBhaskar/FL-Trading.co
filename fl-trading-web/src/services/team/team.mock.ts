// Team & Genealogy Mock Service
import { ITeamService } from './team.service.interface';
import { TeamListResponse, TeamMemberNode, TeamTreeResponse, GenerationCount, TeamSummary } from '@/types/team';
import { MOCK_TEAM_MEMBERS } from '@/mock/team.mock.data';
import { GENERATION_COMMISSION_RATES } from '@/lib/db';

class TeamMockService implements ITeamService {
  private members: TeamMemberNode[] = [...MOCK_TEAM_MEMBERS];

  async getTeamData(params?: { generation?: number | string; status?: string; search?: string }): Promise<TeamListResponse> {
    await new Promise((r) => setTimeout(r, 120));

    let filtered = [...this.members];

    if (params?.generation && params.generation !== 'All' && params.generation !== 'ALL') {
      const genNum = Number(params.generation);
      filtered = filtered.filter((m) => m.generation === genNum);
    }

    if (params?.status && params.status !== 'ALL') {
      filtered = filtered.filter((m) => m.status.toLowerCase() === params.status!.toLowerCase());
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q) ||
          m.phone.includes(q)
      );
    }

    const directs = this.members.filter((m) => m.generation === 1);
    const activeMembers = this.members.filter((m) => m.status === 'Active').length;
    const inactiveMembers = this.members.filter((m) => m.status === 'Inactive').length;
    const totalTeamBV = this.members.reduce((acc, curr) => acc + (curr.personalBV || 0), 0);

    const generationBreakdown: GenerationCount[] = [];
    for (let g = 1; g <= 8; g++) {
      const genMembers = this.members.filter((m) => m.generation === g);
      generationBreakdown.push({
        generation: g,
        count: genMembers.length,
        activeCount: genMembers.filter((m) => m.status === 'Active').length,
        totalBV: genMembers.reduce((sum, m) => sum + (m.personalBV || 0), 0),
        commissionRate: GENERATION_COMMISSION_RATES[g] || 32,
      });
    }

    const summary: TeamSummary = {
      totalMembers: this.members.length,
      activeMembers,
      inactiveMembers,
      directsCount: directs.length,
      totalTeamBV,
      generationBreakdown,
      directTarget: 5,
      directProgressPercent: Math.min(100, Math.round((directs.length / 5) * 100)),
    };

    const matrixLegs = directs.map((d) => ({
      ...d,
      subTeam: this.members.filter((t) => t.sponsorId === d.id),
    }));

    return {
      success: true,
      data: {
        allMembers: filtered,
        directs,
        summary,
        matrixLegs,
      },
    };
  }

  async getTeamMemberById(id: string): Promise<{ success: boolean; data?: TeamMemberNode; error?: string }> {
    await new Promise((r) => setTimeout(r, 80));
    const member = this.members.find((m) => m.id === id);
    if (!member) {
      return { success: false, error: `Downline member #${id} not found.` };
    }
    return { success: true, data: { ...member } };
  }

  async getTeamTree(): Promise<TeamTreeResponse> {
    await new Promise((r) => setTimeout(r, 150));
    const directs = this.members.filter((m) => m.generation === 1);
    const tree = {
      id: 'SSH-849204',
      name: 'Pooja Sharma',
      rank: 'Registered Associate',
      status: 'Active',
      children: directs.map((d) => ({
        ...d,
        children: this.members.filter((m) => m.sponsorId === d.id),
      })),
    };
    return { success: true, data: tree };
  }
}

export const teamMockService = new TeamMockService();
