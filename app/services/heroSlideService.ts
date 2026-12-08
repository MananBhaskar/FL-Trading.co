import { getApiBase } from './tourService';

export interface HeroSlideItem {
  id: string;
  badge: string;
  badgeIcon: string;
  badgeColor: string;
  imageUrl: string;
  imageAlt: string;
  imageFit: 'contain' | 'cover';
  specs: string[];
  priceHighlight: string;
  priceSub: string;
  ctaText: string;
  ctaAction: 'order' | 'tours' | 'rewards' | 'plan';
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (typeof window !== 'undefined') {
    const token =
      localStorage.getItem('ssh_admin_token') ||
      localStorage.getItem('ssh_token') ||
      localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

export const heroSlideService = {
  async getSlides(): Promise<{ success: boolean; data: HeroSlideItem[]; error?: string }> {
    try {
      const res = await fetch(`${getApiBase()}/api/admin/hero-slides`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) return { success: false, data: [], error: json.message || 'Failed to fetch hero slides' };
      return { success: true, data: json.data || [] };
    } catch (err: any) {
      return { success: false, data: [], error: err.message || 'Network error' };
    }
  },

  async createSlide(payload: Omit<HeroSlideItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<{ success: boolean; data?: HeroSlideItem; error?: string }> {
    try {
      const res = await fetch(`${getApiBase()}/api/admin/hero-slides`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) return { success: false, error: json.message || 'Failed to create hero slide' };
      return { success: true, data: json.data };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  },

  async updateSlide(id: string, payload: Partial<HeroSlideItem>): Promise<{ success: boolean; data?: HeroSlideItem; error?: string }> {
    try {
      const res = await fetch(`${getApiBase()}/api/admin/hero-slides/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) return { success: false, error: json.message || 'Failed to update hero slide' };
      return { success: true, data: json.data };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  },

  async deleteSlide(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`${getApiBase()}/api/admin/hero-slides/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok) return { success: false, error: json.message || 'Failed to delete hero slide' };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  },
};
