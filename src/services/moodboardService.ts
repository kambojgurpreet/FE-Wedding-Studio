import { apiClient } from './apiUtils';

export interface MoodboardItem {
  id: string;
  type: 'image' | 'video' | 'text' | 'color';
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: {
    color?: string;
    fontSize?: number;
    fontFamily?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
    borderRadius?: number;
    opacity?: number;
    rotation?: number;
  };
  metadata?: {
    title?: string;
    description?: string;
    tags?: string[];
    source?: string;
  };
}

export interface Moodboard {
  id: string;
  name: string;
  description?: string;
  theme: string;
  canvas_size: { width: number; height: number };
  background_color: string;
  background_image?: string;
  items: MoodboardItem[];
  is_public: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface MoodboardScene {
  id: string;
  moodboard_id: string;
  name: string;
  description?: string;
  duration: number;
  order_index: number;
  transition_type: string;
  scene_data: any;
  created_at: string;
  updated_at: string;
}

export interface CreateMoodboardRequest {
  name: string;
  description?: string;
  theme: string;
  canvas_size: { width: number; height: number };
  background_color: string;
  background_image?: string;
  is_public?: boolean;
}

export interface UpdateMoodboardRequest {
  name?: string;
  description?: string;
  theme?: string;
  canvas_size?: { width: number; height: number };
  background_color?: string;
  background_image?: string;
  items?: MoodboardItem[];
  is_public?: boolean;
}

export interface MoodboardListResponse {
  moodboards: Moodboard[];
  total: number;
  page: number;
  per_page: number;
}

export interface MoodboardExportRequest {
  format: 'pdf' | 'png' | 'video';
  quality?: 'low' | 'medium' | 'high';
  resolution?: { width: number; height: number };
}

class MoodboardService {
  private baseUrl = '/api/v1/moodboards';

  // Moodboard CRUD operations
  async getMoodboards(page = 1, perPage = 20): Promise<MoodboardListResponse> {
    const skip = (page - 1) * perPage;
    const response = await apiClient.get(`${this.baseUrl}/moodboards?skip=${skip}&limit=${perPage}`);
    return response.data;
  }

  async getMoodboard(id: string): Promise<Moodboard> {
    const response = await apiClient.get(`${this.baseUrl}/moodboards/${id}`);
    return response.data;
  }

  async createMoodboard(data: CreateMoodboardRequest): Promise<Moodboard> {
    const response = await apiClient.post(`${this.baseUrl}/moodboards`, data);
    return response.data;
  }

  async updateMoodboard(id: string, data: UpdateMoodboardRequest): Promise<Moodboard> {
    const response = await apiClient.put(`${this.baseUrl}/moodboards/${id}`, data);
    return response.data;
  }

  async deleteMoodboard(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/moodboards/${id}`);
  }

  async duplicateMoodboard(id: string): Promise<Moodboard> {
    const response = await apiClient.post(`${this.baseUrl}/moodboards/${id}/duplicate`);
    return response.data;
  }

  // Moodboard items management
  async addMoodboardItem(moodboardId: string, item: Omit<MoodboardItem, 'id'>): Promise<MoodboardItem> {
    const response = await apiClient.post(`${this.baseUrl}/moodboards/${moodboardId}/items`, item);
    return response.data;
  }

  async updateMoodboardItem(moodboardId: string, itemId: string, updates: Partial<MoodboardItem>): Promise<MoodboardItem> {
    const response = await apiClient.put(`${this.baseUrl}/moodboards/${moodboardId}/items/${itemId}`, updates);
    return response.data;
  }

  async deleteMoodboardItem(moodboardId: string, itemId: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/moodboards/${moodboardId}/items/${itemId}`);
  }

  async reorderMoodboardItems(moodboardId: string, itemIds: string[]): Promise<void> {
    await apiClient.post(`${this.baseUrl}/moodboards/${moodboardId}/items/reorder`, { item_ids: itemIds });
  }

  // Moodboard scenes management
  async getMoodboardScenes(moodboardId: string): Promise<MoodboardScene[]> {
    const response = await apiClient.get(`${this.baseUrl}/moodboards/${moodboardId}/scenes`);
    return response.data;
  }

  async createMoodboardScene(moodboardId: string, scene: {
    name: string;
    description?: string;
    duration: number;
    transition_type: string;
    scene_data: any;
  }): Promise<MoodboardScene> {
    const response = await apiClient.post(`${this.baseUrl}/moodboards/${moodboardId}/scenes`, scene);
    return response.data;
  }

  async updateMoodboardScene(moodboardId: string, sceneId: string, updates: Partial<MoodboardScene>): Promise<MoodboardScene> {
    const response = await apiClient.put(`${this.baseUrl}/moodboards/${moodboardId}/scenes/${sceneId}`, updates);
    return response.data;
  }

  async deleteMoodboardScene(moodboardId: string, sceneId: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/moodboards/${moodboardId}/scenes/${sceneId}`);
  }

  // Export and sharing
  async exportMoodboard(id: string, options: MoodboardExportRequest): Promise<Blob> {
    const response = await apiClient.post(`${this.baseUrl}/moodboards/${id}/export`, options, {
      responseType: 'blob'
    });
    return response.data;
  }

  async shareMoodboard(id: string, isPublic: boolean): Promise<{ shareUrl: string }> {
    const response = await apiClient.post(`${this.baseUrl}/moodboards/${id}/share`, { is_public: isPublic });
    return response.data;
  }

  async getPublicMoodboards(page = 1, perPage = 20): Promise<MoodboardListResponse> {
    const skip = (page - 1) * perPage;
    const response = await apiClient.get(`${this.baseUrl}/public?skip=${skip}&limit=${perPage}`);
    return response.data;
  }

  async getFeaturedMoodboards(): Promise<Moodboard[]> {
    const response = await apiClient.get(`${this.baseUrl}/featured`);
    return response.data;
  }

  // Templates and inspiration
  async getMoodboardTemplates(): Promise<Moodboard[]> {
    const response = await apiClient.get(`${this.baseUrl}/templates`);
    return response.data;
  }

  async createFromTemplate(templateId: string, name: string): Promise<Moodboard> {
    const response = await apiClient.post(`${this.baseUrl}/templates/${templateId}/create`, { name });
    return response.data;
  }

  // Collaboration
  async inviteCollaborator(moodboardId: string, email: string, role: 'viewer' | 'editor'): Promise<void> {
    await apiClient.post(`${this.baseUrl}/moodboards/${moodboardId}/collaborators`, { email, role });
  }

  async getCollaborators(moodboardId: string): Promise<Array<{ email: string; role: string; status: string }>> {
    const response = await apiClient.get(`${this.baseUrl}/moodboards/${moodboardId}/collaborators`);
    return response.data;
  }

  async removeCollaborator(moodboardId: string, email: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/moodboards/${moodboardId}/collaborators/${email}`);
  }

  // Asset management
  async uploadAsset(file: File, moodboardId?: string): Promise<{ url: string; assetId: string }> {
    const formData = new FormData();
    formData.append('file', file);
    if (moodboardId) {
      formData.append('moodboard_id', moodboardId);
    }

    const response = await apiClient.post(`${this.baseUrl}/assets/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getAssets(moodboardId?: string): Promise<Array<{ id: string; url: string; type: string; name: string }>> {
    const url = moodboardId 
      ? `${this.baseUrl}/assets?moodboard_id=${moodboardId}`
      : `${this.baseUrl}/assets`;
    
    const response = await apiClient.get(url);
    return response.data;
  }

  async deleteAsset(assetId: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/assets/${assetId}`);
  }

  // Search and filtering
  async searchMoodboards(query: string, filters: {
    theme?: string;
    isPublic?: boolean;
    isFeatured?: boolean;
    tags?: string[];
  } = {}): Promise<Moodboard[]> {
    const params = new URLSearchParams();
    params.append('q', query);
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, v));
        } else {
          params.append(key, value.toString());
        }
      }
    });

    const response = await apiClient.get(`${this.baseUrl}/search?${params.toString()}`);
    return response.data;
  }

  // Analytics
  async getMoodboardAnalytics(id: string): Promise<{
    views: number;
    shares: number;
    likes: number;
    downloads: number;
    viewHistory: Array<{ date: string; views: number }>;
  }> {
    const response = await apiClient.get(`${this.baseUrl}/moodboards/${id}/analytics`);
    return response.data;
  }
}

export const moodboardService = new MoodboardService();
