/**
 * Services Index
 * Centralized exports for all frontend services
 */

// Import statements should come first
import shootRequestServiceDefault from './shootRequestService';
import assetServiceDefault from './assetService';
import paymentServiceDefault from './paymentService';
import videoServiceDefault from './videoService';

// Core services - export the instances
export { shootRequestService } from './shootRequestService';
export { assetService } from './assetService';
export { paymentService } from './paymentService';
export { videoService } from './videoService';

// Also export defaults for convenience
export {
  shootRequestServiceDefault,
  assetServiceDefault,
  paymentServiceDefault,
  videoServiceDefault,
};

// API utilities
export * from './apiUtils';

// Type exports for easy importing
export type {
  ShootRequestCreateData,
  ShootRequestResponse,
  ShootRequestListResponse,
  QuotaCheckResponse,
  CreditSummaryResponse,
} from './shootRequestService';

export type {
  Asset,
  AssetFilters,
  AssetUploadData,
  AssetResponse,
  AssetCategory,
} from './assetService';

export type {
  CreditPackage,
  PaymentIntent,
  PaymentHistory,
  PaymentHistoryResponse,
} from './paymentService';

export type {
  Video,
  VideoLibraryResponse,
  VideoUploadSession,
  VideoUploadComplete,
} from './videoService';

export type {
  ApiResponse,
  PaginatedResponse,
  QueryParams,
  UploadProgressCallback,
} from './apiUtils';
