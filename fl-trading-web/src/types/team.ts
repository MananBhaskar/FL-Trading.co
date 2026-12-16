// SS Healthcare - Team & Genealogy Domain Types

export interface TeamMemberNode {
  id: string;
  name: string;
  phone: string;
  email: string;
  level: number;
  generation: number;
  rank: string;
  joinedDate: string;
  directCount: number;
  teamSize: number;
  personalBV: number;
  teamBV: number;
  status: 'Active' | 'Inactive';
  sponsorId: string;
  sponsorName?: string;
}

export interface GenerationCount {
  generation: number;
  count: number;
  activeCount: number;
  totalBV: number;
  commissionRate: number;
}

export interface TeamSummary {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  directsCount: number;
  totalTeamBV: number;
  generationBreakdown: GenerationCount[];
  directTarget: number;
  directProgressPercent: number;
}

export interface TeamListResponse {
  success: boolean;
  data?: {
    allMembers: TeamMemberNode[];
    directs: TeamMemberNode[];
    summary: TeamSummary;
    matrixLegs?: any[];
  };
  error?: string;
}

export interface TeamTreeResponse {
  success: boolean;
  data?: any;
  error?: string;
}
