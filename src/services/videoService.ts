/**
 * Video Service
 * Handles user uploaded video management operations
 */

import { apiClient, ApiResponse, PaginatedResponse, handleApiError } from './apiUtils';

// Types
export interface Video {
  id: number;
  title: string;
  description?: string;
  video_url: string;
  thumbnail_url?: string;
  duration?: number;
  file_size: number;
  video_format: string;
  resolution?: string;
  is_public: boolean;
  created_at: string;
  updated_at?: string;
}

export interface VideoLibraryResponse {
  videos: Video[];
  total_count: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface VideoUploadSession {
  upload_session_id: string;
  chunk_size: number;
  total_chunks: number;
  upload_url_pattern: string;
}

export interface VideoUploadComplete {
  video_id: number;
  status: string;
  processing_job: {
    id: string;
    video_id: number;
    status: string;
    created_at: number;
    phases: Array<{
      name: string;
      status: string;
      progress: number;
    }>;
  };
  video_url: string;
  file_size: number;
  estimated_processing_time: string;
}

/**
 * Video Service Class
 */
class VideoService {
  private baseUrl = '/videos';

  /**
   * Get user's video library
   */
  async getVideoLibrary(skip = 0, limit = 20): Promise<VideoLibraryResponse> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/library?skip=${skip}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Get video details by ID
   */
  async getVideoDetails(videoId: number): Promise<Video> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/${videoId}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Start chunked video upload session
   */
  async startUploadSession(
    filename: string,
    fileSize: number,
    chunkSize = 1024 * 1024
  ): Promise<VideoUploadSession> {
    try {
      const params = new URLSearchParams({
        filename,
        file_size: fileSize.toString(),
        chunk_size: chunkSize.toString()
      });
      
      const response = await apiClient.post(`${this.baseUrl}/upload/start?${params}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Upload a video chunk
   */
  async uploadChunk(
    uploadSessionId: string,
    chunkNumber: number,
    chunkData: Blob
  ): Promise<{
    chunk_number: number;
    status: string;
    upload_session_id: string;
    chunks_received: number;
    total_chunks: number;
  }> {
    try {
      const formData = new FormData();
      formData.append('file', chunkData);

      const response = await apiClient.post(`${this.baseUrl}/upload/chunk/${uploadSessionId}/${chunkNumber}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Complete video upload
   */
  async completeUpload(
    uploadSessionId: string,
    title: string,
    description?: string
  ): Promise<VideoUploadComplete> {
    try {
      const params = new URLSearchParams({
        title,
        ...(description && { description })
      });

      const response = await apiClient.post(`${this.baseUrl}/upload/complete/${uploadSessionId}?${params}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Get video processing status
   */
  async getProcessingStatus(videoId: string): Promise<{
    video_id: string;
    status: string;
    progress: number;
    current_phase: string;
    phases: Array<{
      name: string;
      status: string;
      progress: number;
      explanation?: string;
    }>;
    estimated_time_remaining?: string;
  }> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/processing/status/${videoId}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Delete a video
   */
  async deleteVideo(videoId: number): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.delete(`${this.baseUrl}/${videoId}`);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }

  /**
   * Update video details
   */
  async updateVideo(
    videoId: number,
    updates: Partial<Pick<Video, 'title' | 'description' | 'is_public'>>
  ): Promise<Video> {
    try {
      const response = await apiClient.patch(`${this.baseUrl}/${videoId}`, updates);
      return response.data;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
}

// Create service instance
export const videoService = new VideoService();

// Export default for convenience
export default videoService;
