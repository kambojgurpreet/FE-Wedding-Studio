import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, 
  CheckCircle, 
  AlertCircle, 
  X, 
  Image as ImageIcon,
  BarChart3,
  Zap,
  RefreshCw,
  Info,
  AlertTriangle
} from 'lucide-react';
import { useAssetValidation, AssetValidationResult } from '../hooks/useAssetValidation';
import { toast } from 'react-hot-toast';

interface AssetUploadProps {
  onUploadComplete?: (result: AssetValidationResult) => void;
  onClose?: () => void;
  assetType?: string;
  className?: string;
}

interface UploadedFile {
  file: File;
  preview: string;
  validationResult?: AssetValidationResult;
  isValidating: boolean;
  error?: string;
}

const AssetUploadWithValidation: React.FC<AssetUploadProps> = ({
  onUploadComplete,
  onClose,
  assetType = 'photo',
  className = ''
}) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [showQualityDetails, setShowQualityDetails] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { validating, uploadAndValidate, error } = useAssetValidation();

  const handleFiles = useCallback((fileList: FileList) => {
    const newFiles: UploadedFile[] = [];
    
    Array.from(fileList).forEach((file) => {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name}: Only image files are supported`);
        return;
      }
      
      // Validate file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        toast.error(`${file.name}: File size exceeds 50MB limit`);
        return;
      }

      const preview = URL.createObjectURL(file);
      newFiles.push({
        file,
        preview,
        isValidating: false
      });
    });

    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    if (e.dataTransfer.files) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const removeFile = useCallback((index: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  }, []);

  const validateAndUploadFile = useCallback(async (
    fileData: UploadedFile, 
    index: number,
    metadata: {
      title?: string;
      description?: string;
      category?: string;
    }
  ) => {
    setFiles(prev => prev.map((f, i) => 
      i === index ? { ...f, isValidating: true, error: undefined } : f
    ));

    try {
      const result = await uploadAndValidate(fileData.file, {
        asset_type: assetType,
        ...metadata
      });

      setFiles(prev => prev.map((f, i) => 
        i === index ? { 
          ...f, 
          isValidating: false, 
          validationResult: result,
          error: result.success ? undefined : result.error_message
        } : f
      ));

      if (result.success && onUploadComplete) {
        onUploadComplete(result);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setFiles(prev => prev.map((f, i) => 
        i === index ? { 
          ...f, 
          isValidating: false, 
          error: errorMessage
        } : f
      ));
    }
  }, [uploadAndValidate, assetType, onUploadComplete]);

  const getQualityColor = (score?: number) => {
    if (!score) return 'text-gray-400';
    if (score >= 0.8) return 'text-green-500';
    if (score >= 0.6) return 'text-yellow-500';
    if (score >= 0.4) return 'text-orange-500';
    return 'text-red-500';
  };

  const getQualityLabel = (score?: number) => {
    if (!score) return 'Unknown';
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    if (score >= 0.4) return 'Fair';
    return 'Poor';
  };

  const renderValidationStatus = (fileData: UploadedFile) => {
    if (fileData.isValidating) {
      return (
        <div className="flex items-center text-blue-500">
          <RefreshCw className="w-4 h-4 animate-spin mr-2" />
          <span className="text-sm">Validating...</span>
        </div>
      );
    }

    if (fileData.error) {
      return (
        <div className="flex items-center text-red-500">
          <AlertCircle className="w-4 h-4 mr-2" />
          <span className="text-sm">{fileData.error}</span>
        </div>
      );
    }

    if (fileData.validationResult?.success) {
      const score = fileData.validationResult.quality_score;
      return (
        <div className="space-y-2">
          <div className="flex items-center text-green-500">
            <CheckCircle className="w-4 h-4 mr-2" />
            <span className="text-sm">Validated Successfully</span>
          </div>
          
          {score && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Quality Score:</span>
              <div className="flex items-center">
                <span className={`text-sm font-medium ${getQualityColor(score)}`}>
                  {(score * 100).toFixed(0)}% ({getQualityLabel(score)})
                </span>
                <BarChart3 className={`w-4 h-4 ml-2 ${getQualityColor(score)}`} />
              </div>
            </div>
          )}

          {fileData.validationResult.recommendations && 
           fileData.validationResult.recommendations.length > 0 && (
            <div className="mt-2">
              <div className="flex items-center text-amber-600 mb-1">
                <Info className="w-3 h-3 mr-1" />
                <span className="text-xs font-medium">Recommendations:</span>
              </div>
              <ul className="text-xs text-gray-600 space-y-1">
                {fileData.validationResult.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start">
                    <span className="text-amber-500 mr-1">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            Upload & Validate Assets
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Advanced validation with quality assessment and duplicate detection
          </p>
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

      {/* Drag & Drop Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-pink-400 bg-pink-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h4 className="text-lg font-medium text-gray-900 mb-2">
          Drag & drop images here
        </h4>
        <p className="text-sm text-gray-600 mb-4">
          or click to browse files
        </p>
        <div className="text-xs text-gray-500">
          Supported: JPEG, PNG, WebP, TIFF, BMP • Max size: 50MB
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-6 space-y-4">
          <h4 className="text-lg font-medium text-gray-900">
            Files ({files.length})
          </h4>
          
          {files.map((fileData, index) => (
            <div
              key={index}
              className="bg-gray-50 rounded-lg p-4 border border-gray-200"
            >
              <div className="flex items-start space-x-4">
                {/* Preview */}
                <div className="flex-shrink-0">
                  <img
                    src={fileData.preview}
                    alt={fileData.file.name}
                    className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                  />
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {fileData.file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(fileData.file.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    
                    <button
                      onClick={() => removeFile(index)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Validation Status */}
                  <div className="mt-3">
                    {renderValidationStatus(fileData)}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3 flex items-center space-x-2">
                    {!fileData.validationResult && !fileData.isValidating && (
                      <button
                        onClick={() => validateAndUploadFile(fileData, index, {
                          title: fileData.file.name.split('.')[0]
                        })}
                        disabled={validating}
                        className="px-3 py-1 bg-pink-600 text-white text-sm rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                      >
                        <Zap className="w-3 h-3 mr-1" />
                        Validate & Upload
                      </button>
                    )}

                    {fileData.validationResult?.success && (
                      <div className="flex items-center space-x-2">
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                          Asset ID: {fileData.validationResult.asset_id}
                        </span>
                        
                        {fileData.validationResult.quality_score && (
                          <button
                            onClick={() => setShowQualityDetails(
                              showQualityDetails === index ? null : index
                            )}
                            className="text-xs text-blue-600 hover:text-blue-800 underline"
                          >
                            Quality Details
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Quality Details */}
                  {showQualityDetails === index && fileData.validationResult?.validation_details && (
                    <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200">
                      <h5 className="text-sm font-medium text-gray-900 mb-2">
                        Detailed Analysis
                      </h5>
                      
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>
                          <span className="text-gray-600">Dimensions:</span>
                          <span className="ml-2 font-medium">
                            {fileData.validationResult.validation_details.analysis?.dimensions?.join('×')}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Format:</span>
                          <span className="ml-2 font-medium">
                            {fileData.validationResult.validation_details.analysis?.format}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">File Size:</span>
                          <span className="ml-2 font-medium">
                            {((fileData.validationResult.validation_details.analysis?.file_size || 0) / (1024 * 1024)).toFixed(2)} MB
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Megapixels:</span>
                          <span className="ml-2 font-medium">
                            {fileData.validationResult.validation_details.analysis?.megapixels}MP
                          </span>
                        </div>
                      </div>

                      {fileData.validationResult.validation_details.analysis?.content_analysis && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <h6 className="text-xs font-medium text-gray-700 mb-2">Content Analysis</h6>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {fileData.validationResult.validation_details.analysis.content_analysis.has_people && (
                              <div className="flex items-center text-green-600">
                                <span>People detected</span>
                              </div>
                            )}
                            {fileData.validationResult.validation_details.analysis.content_analysis.is_blurry && (
                              <div className="flex items-center text-amber-600">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                <span>Image appears blurry</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3" />
            <div>
              <h4 className="text-sm font-medium text-red-800">Upload Error</h4>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetUploadWithValidation;
