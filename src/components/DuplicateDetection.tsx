import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle,
  Copy,
  CheckCircle,
  X,
  Eye,
  Trash2,
  RefreshCw,
  Clock,
  User
} from 'lucide-react';
import { useAssetValidation, DuplicateCheckResult } from '../hooks/useAssetValidation';

interface DuplicateDetectionProps {
  assetId: number;
  onResolve?: (action: 'keep_both' | 'keep_original' | 'keep_new') => void;
  onClose?: () => void;
  className?: string;
}

interface DuplicateInfo {
  asset_id: number;
  similarity_score?: number;
  detected_at: string;
  user_confirmed: boolean;
}

const DuplicateDetection: React.FC<DuplicateDetectionProps> = ({
  assetId,
  onResolve,
  onClose,
  className = ''
}) => {
  const [duplicateResult, setDuplicateResult] = useState<DuplicateCheckResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  
  const { checkDuplicates } = useAssetValidation();

  useEffect(() => {
    loadDuplicateCheck();
  }, [assetId]);

  const loadDuplicateCheck = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await checkDuplicates(assetId);
      setDuplicateResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check duplicates');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = (action: 'keep_both' | 'keep_original' | 'keep_new') => {
    setSelectedAction(action);
    if (onResolve) {
      onResolve(action);
    }
  };

  const getSimilarityColor = (score?: number) => {
    if (!score) return 'text-gray-500';
    if (score >= 0.9) return 'text-red-600';
    if (score >= 0.7) return 'text-orange-600';
    if (score >= 0.5) return 'text-yellow-600';
    return 'text-blue-600';
  };

  const getSimilarityLabel = (score?: number) => {
    if (!score) return 'Unknown';
    if (score >= 0.9) return 'Very Similar';
    if (score >= 0.7) return 'Similar';
    if (score >= 0.5) return 'Somewhat Similar';
    return 'Different';
  };

  const renderDuplicateItem = (duplicate: DuplicateInfo, type: 'exact' | 'similar') => (
    <div key={duplicate.asset_id} className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <Copy className={`w-4 h-4 mr-2 ${type === 'exact' ? 'text-red-500' : 'text-orange-500'}`} />
            <span className="text-sm font-medium text-gray-900">
              Asset ID: {duplicate.asset_id}
            </span>
            {type === 'exact' && (
              <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                Exact Match
              </span>
            )}
          </div>

          {duplicate.similarity_score && (
            <div className="mb-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Similarity:</span>
                <span className={`font-medium ${getSimilarityColor(duplicate.similarity_score)}`}>
                  {(duplicate.similarity_score * 100).toFixed(1)}% - {getSimilarityLabel(duplicate.similarity_score)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div
                  className={`h-2 rounded-full ${
                    duplicate.similarity_score >= 0.9 ? 'bg-red-500' :
                    duplicate.similarity_score >= 0.7 ? 'bg-orange-500' :
                    duplicate.similarity_score >= 0.5 ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${duplicate.similarity_score * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center text-xs text-gray-500 mb-3">
            <Clock className="w-3 h-3 mr-1" />
            <span>Detected {new Date(duplicate.detected_at).toLocaleDateString()}</span>
            {duplicate.user_confirmed && (
              <>
                <span className="mx-2">•</span>
                <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                <span>User Confirmed</span>
              </>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button className="flex items-center px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition-colors">
              <Eye className="w-3 h-3 mr-1" />
              View Asset
            </button>
            
            {!duplicate.user_confirmed && (
              <button className="flex items-center px-3 py-1 text-xs bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors">
                <Trash2 className="w-3 h-3 mr-1" />
                Remove Duplicate
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
          <span className="ml-3 text-gray-600">Checking for duplicates...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center py-8 text-red-600">
          <AlertTriangle className="w-8 h-8 mr-3" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!duplicateResult) {
    return null;
  }

  const totalDuplicates = duplicateResult.exact_duplicates.length + duplicateResult.similar_images.length;

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          {duplicateResult.has_duplicates ? (
            <AlertTriangle className="w-6 h-6 text-orange-500 mr-3" />
          ) : (
            <CheckCircle className="w-6 h-6 text-green-500 mr-3" />
          )}
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Duplicate Detection
            </h3>
            <p className="text-sm text-gray-600">
              Asset ID: {duplicateResult.asset_id}
            </p>
          </div>
        </div>
        
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* No Duplicates Found */}
      {!duplicateResult.has_duplicates && (
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">
            No Duplicates Found
          </h4>
          <p className="text-gray-600">
            This asset appears to be unique in your collection.
          </p>
        </div>
      )}

      {/* Duplicates Found */}
      {duplicateResult.has_duplicates && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 mr-3" />
              <div>
                <h4 className="text-sm font-medium text-orange-800">
                  Duplicates Detected
                </h4>
                <p className="text-sm text-orange-700 mt-1">
                  Found {totalDuplicates} potential duplicate(s) for this asset.
                  {duplicateResult.exact_duplicates.length > 0 && (
                    <> {duplicateResult.exact_duplicates.length} exact match(es)</>
                  )}
                  {duplicateResult.exact_duplicates.length > 0 && duplicateResult.similar_images.length > 0 && (
                    <> and </>
                  )}
                  {duplicateResult.similar_images.length > 0 && (
                    <> {duplicateResult.similar_images.length} similar image(s)</>
                  )}
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Exact Duplicates */}
          {duplicateResult.exact_duplicates.length > 0 && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Copy className="w-5 h-5 text-red-500 mr-2" />
                Exact Duplicates ({duplicateResult.exact_duplicates.length})
              </h4>
              <div className="space-y-3">
                {duplicateResult.exact_duplicates.map(duplicate => 
                  renderDuplicateItem(duplicate, 'exact')
                )}
              </div>
            </div>
          )}

          {/* Similar Images */}
          {duplicateResult.similar_images.length > 0 && (
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <Copy className="w-5 h-5 text-orange-500 mr-2" />
                Similar Images ({duplicateResult.similar_images.length})
              </h4>
              <div className="space-y-3">
                {duplicateResult.similar_images.map(duplicate => 
                  renderDuplicateItem(duplicate, 'similar')
                )}
              </div>
            </div>
          )}

          {/* Resolution Actions */}
          {onResolve && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                How would you like to handle these duplicates?
              </h4>
              
              <div className="space-y-2">
                <button
                  onClick={() => handleResolve('keep_both')}
                  className={`w-full p-3 text-left rounded-lg border transition-colors ${
                    selectedAction === 'keep_both'
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Keep Both Assets</div>
                      <div className="text-sm text-gray-500">
                        Maintain both the original and new asset
                      </div>
                    </div>
                    {selectedAction === 'keep_both' && (
                      <CheckCircle className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                </button>

                <button
                  onClick={() => handleResolve('keep_original')}
                  className={`w-full p-3 text-left rounded-lg border transition-colors ${
                    selectedAction === 'keep_original'
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Keep Original Only</div>
                      <div className="text-sm text-gray-500">
                        Remove the new asset and keep the existing one
                      </div>
                    </div>
                    {selectedAction === 'keep_original' && (
                      <CheckCircle className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                </button>

                <button
                  onClick={() => handleResolve('keep_new')}
                  className={`w-full p-3 text-left rounded-lg border transition-colors ${
                    selectedAction === 'keep_new'
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Keep New Only</div>
                      <div className="text-sm text-gray-500">
                        Replace the original asset with the new one
                      </div>
                    </div>
                    {selectedAction === 'keep_new' && (
                      <CheckCircle className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
        <button
          onClick={loadDuplicateCheck}
          className="text-blue-600 hover:text-blue-800 underline text-sm"
        >
          Refresh Check
        </button>
        
        <div className="text-xs text-gray-500">
          Duplicate detection uses perceptual hashing for similar image detection
        </div>
      </div>
    </div>
  );
};

export default DuplicateDetection;
