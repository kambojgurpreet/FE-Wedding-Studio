import React, { useState, useRef, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiCamera, FiUpload, FiVideo, FiImage, FiX, FiCheck, FiAlertCircle } from 'react-icons/fi';
import useAccessibility from '../../hooks/useAccessibility';

// Type assertions to fix React 19 compatibility with react-icons
const Camera = FiCamera as React.ComponentType<any>;
const Upload = FiUpload as React.ComponentType<any>;
const Video = FiVideo as React.ComponentType<any>;
const Image = FiImage as React.ComponentType<any>;
const X = FiX as React.ComponentType<any>;
const Check = FiCheck as React.ComponentType<any>;
const AlertCircle = FiAlertCircle as React.ComponentType<any>;

interface MobileUploadProps {
  onUpload: (files: File[]) => Promise<void>;
  acceptedTypes?: string[];
  maxSize?: number;
  multiple?: boolean;
  className?: string;
  uploadType?: 'image' | 'video' | 'any';
}

interface UploadProgress {
  file: File;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

const MobileUpload: React.FC<MobileUploadProps> = ({
  onUpload,
  acceptedTypes = ['image/*', 'video/*'],
  maxSize = 100 * 1024 * 1024, // 100MB
  multiple = true,
  className = '',
  uploadType = 'any'
}) => {
  const [uploads, setUploads] = useState<UploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const { announce, handleKeyboardNavigation } = useAccessibility();

  // Format file size for display
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Validate file
  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File size must be less than ${formatFileSize(maxSize)}`;
    }

    const fileType = file.type;
    const isValidType = acceptedTypes.some(type => {
      if (type.endsWith('/*')) {
        return fileType.startsWith(type.slice(0, -1));
      }
      return fileType === type;
    });

    if (!isValidType) {
      return `File type ${fileType} is not supported`;
    }

    return null;
  };

  // Handle file selection
  const handleFiles = useCallback(async (files: File[]) => {
    const validFiles: File[] = [];
    const newUploads: UploadProgress[] = [];

    files.forEach(file => {
      const error = validateFile(file);
      if (error) {
        announce(`Error with ${file.name}: ${error}`, 'assertive');
        newUploads.push({
          file,
          progress: 0,
          status: 'error',
          error
        });
      } else {
        validFiles.push(file);
        newUploads.push({
          file,
          progress: 0,
          status: 'uploading'
        });
      }
    });

    setUploads(prev => [...prev, ...newUploads]);

    if (validFiles.length === 0) return;

    setIsUploading(true);
    announce(`Starting upload of ${validFiles.length} file${validFiles.length > 1 ? 's' : ''}`);

    try {
      // Simulate upload progress
      for (const file of validFiles) {
        const uploadIndex = uploads.length + newUploads.findIndex(u => u.file === file);
        
        // Simulate progress updates
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 100));
          setUploads(prev => 
            prev.map((upload, index) => 
              index === uploadIndex 
                ? { ...upload, progress }
                : upload
            )
          );
        }

        // Mark as completed
        setUploads(prev => 
          prev.map((upload, index) => 
            index === uploadIndex 
              ? { ...upload, status: 'completed', progress: 100 }
              : upload
          )
        );
      }

      await onUpload(validFiles);
      announce(`Successfully uploaded ${validFiles.length} file${validFiles.length > 1 ? 's' : ''}`);
    } catch (error) {
      console.error('Upload error:', error);
      announce('Upload failed. Please try again.', 'assertive');
      
      // Mark uploads as failed
      setUploads(prev => 
        prev.map(upload => 
          upload.status === 'uploading' 
            ? { ...upload, status: 'error', error: 'Upload failed' }
            : upload
        )
      );
    } finally {
      setIsUploading(false);
    }
  }, [onUpload, uploads.length, maxSize, acceptedTypes, announce]);

  // Dropzone configuration
  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop: handleFiles,
    accept: acceptedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxSize,
    multiple,
    disabled: isUploading
  });

  // Handle camera capture
  const handleCameraCapture = () => {
    if (cameraInputRef.current) {
      cameraInputRef.current.click();
    }
  };

  // Handle file input
  const handleFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Remove upload
  const removeUpload = (index: number) => {
    setUploads(prev => prev.filter((_, i) => i !== index));
    announce('File removed from upload queue');
  };

  // Clear all uploads
  const clearUploads = () => {
    setUploads([]);
    announce('Upload queue cleared');
  };

  return (
    <div className={`mobile-upload ${className}`}>
      {/* Skip link for accessibility */}
      <a 
        href="#upload-results" 
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('upload-results')?.focus();
        }}
      >
        Skip to upload results
      </a>

      {/* Main upload area */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200
          ${isDragActive && !isDragReject ? 'border-primary-500 bg-primary-50' : ''}
          ${isDragReject ? 'border-red-500 bg-red-50' : ''}
          ${!isDragActive ? 'border-gray-300 hover:border-gray-400' : ''}
          ${isUploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
        `}
        role="button"
        tabIndex={0}
        aria-label={`Upload ${uploadType} files by dropping them here or clicking to select`}
        onKeyDown={(e) => handleKeyboardNavigation(e.nativeEvent, { onEnter: () => handleFileInput() })}
      >
        <input {...getInputProps()} ref={fileInputRef} />
        
        {/* Upload icon */}
        <div className="mx-auto w-16 h-16 mb-4 text-gray-400">
          {uploadType === 'image' && <Image size={64} />}
          {uploadType === 'video' && <Video size={64} />}
          {uploadType === 'any' && <Upload size={64} />}
        </div>

        {/* Upload text */}
        <div className="space-y-2">
          <p className="text-lg font-medium text-gray-900">
            {isDragActive ? 'Drop files here' : 'Upload your files'}
          </p>
          <p className="text-sm text-gray-500">
            Drag and drop files here, or click to select
          </p>
          <p className="text-xs text-gray-400">
            Supports: {acceptedTypes.join(', ')} • Max size: {formatFileSize(maxSize)}
          </p>
        </div>

        {/* Mobile action buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleFileInput();
            }}
            className="btn-primary flex items-center justify-center gap-2"
            disabled={isUploading}
          >
            <Upload size={20} />
            Choose Files
          </button>
          
          {/* Camera button for mobile devices */}
          {(uploadType === 'image' || uploadType === 'any') && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCameraCapture();
              }}
              className="btn-secondary flex items-center justify-center gap-2"
              disabled={isUploading}
            >
              <Camera size={20} />
              Take Photo
            </button>
          )}
        </div>

        {/* Hidden camera input */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            if (e.target.files) {
              handleFiles(Array.from(e.target.files));
            }
          }}
          className="hidden"
          aria-hidden="true"
        />
      </div>

      {/* Upload progress */}
      {uploads.length > 0 && (
        <div id="upload-results" className="mt-6" tabIndex={-1}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Upload Progress ({uploads.length} file{uploads.length > 1 ? 's' : ''})
            </h3>
            <button
              onClick={clearUploads}
              className="text-sm text-gray-500 hover:text-gray-700 focus-visible"
              disabled={isUploading}
            >
              Clear All
            </button>
          </div>

          <div className="space-y-3">
            {uploads.map((upload, index) => (
              <div
                key={`${upload.file.name}-${index}`}
                className="bg-white rounded-lg border border-gray-200 p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex-shrink-0">
                        {upload.status === 'completed' && (
                          <Check className="w-5 h-5 text-green-500" />
                        )}
                        {upload.status === 'error' && (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                        {upload.status === 'uploading' && (
                          <div className="loading-spinner w-5 h-5 text-primary-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {upload.file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(upload.file.size)}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar */}
                    {upload.status === 'uploading' && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${upload.progress}%` }}
                          role="progressbar"
                          aria-valuenow={upload.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Upload progress for ${upload.file.name}`}
                        />
                      </div>
                    )}

                    {/* Error message */}
                    {upload.status === 'error' && upload.error && (
                      <p className="text-sm text-red-600 mt-1">{upload.error}</p>
                    )}

                    {/* Success message */}
                    {upload.status === 'completed' && (
                      <p className="text-sm text-green-600 mt-1">Upload completed</p>
                    )}
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={() => removeUpload(index)}
                    className="ml-3 p-1 text-gray-400 hover:text-gray-600 focus-visible"
                    disabled={upload.status === 'uploading'}
                    aria-label={`Remove ${upload.file.name} from queue`}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileUpload;
