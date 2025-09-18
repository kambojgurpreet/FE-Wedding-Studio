import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, 
  X, 
  Check, 
  AlertCircle, 
  Image, 
  Video, 
  File,
  Cloud,
  Loader
} from 'lucide-react';

interface FileUploadProps {
  onUploadComplete?: (assets: UploadedAsset[]) => void;
  onUploadProgress?: (progress: UploadProgress) => void;
  acceptedTypes?: string[];
  maxFiles?: number;
  maxFileSize?: number; // in MB
  allowMultiple?: boolean;
}

interface UploadedAsset {
  id: string;
  filename: string;
  url: string;
  type: string;
  size: number;
}

interface UploadProgress {
  filename: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

interface FileWithPreview extends File {
  preview?: string;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const FileUpload: React.FC<FileUploadProps> = ({
  onUploadComplete,
  onUploadProgress,
  acceptedTypes = ['image/*', 'video/*'],
  maxFiles = 10,
  maxFileSize = 100, // 100MB default
  allowMultiple = true
}) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateFileId = () => Math.random().toString(36).substr(2, 9);

  const getFileIcon = (file: File) => {
    if (file.type && file.type.startsWith('image/')) return Image;
    if (file.type && file.type.startsWith('video/')) return Video;
    return File;
  };

  const getFilePreview = (file: File): string | undefined => {
    if (file.type && file.type.startsWith('image/')) {
      return URL.createObjectURL(file);
    }
    return undefined;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateFile = useCallback((file: File): string | undefined => {
    // Check file size
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size exceeds ${maxFileSize}MB limit`;
    }

    // Check file type
    const isTypeAccepted = acceptedTypes.some(type => {
      if (type === 'image/*') return file.type && file.type.startsWith('image/');
      if (type === 'video/*') return file.type && file.type.startsWith('video/');
      return file.type === type;
    });

    if (!isTypeAccepted) {
      return `File type ${file.type} is not accepted`;
    }

    return undefined;
  }, [maxFileSize, acceptedTypes]);

  const handleFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    
    if (files.length + fileArray.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }

    const processedFiles: FileWithPreview[] = fileArray.map(file => {
      const error = validateFile(file);
      const preview = getFilePreview(file);
      
      return Object.assign(file, {
        id: generateFileId(),
        preview,
        progress: 0,
        status: error ? 'error' as const : 'pending' as const,
        error
      });
    });

    setFiles(prev => [...prev, ...processedFiles]);
  }, [files.length, maxFiles, validateFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles.length > 0) {
      handleFiles(droppedFiles);
    }
  }, [handleFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const removeFile = (fileId: string) => {
    setFiles(prev => {
      const updatedFiles = prev.filter(f => f.id !== fileId);
      // Clean up preview URLs
      const fileToRemove = prev.find(f => f.id === fileId);
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return updatedFiles;
    });
  };

  const uploadFile = async (file: FileWithPreview): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('asset_type', (file.type && file.type.startsWith('image/')) ? 'photo' : 'video');
    formData.append('title', file.name);

    try {
      // Get auth token (using the correct token key)
      const token = localStorage.getItem('wedding_studio_token');
      
      const xhr = new XMLHttpRequest();
      
      return new Promise((resolve, reject) => {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            
            setFiles(prev => prev.map(f => 
              f.id === file.id 
                ? { ...f, progress, status: 'uploading' as const }
                : f
            ));
            
            onUploadProgress?.({
              filename: file.name,
              progress,
              status: 'uploading'
            });
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setFiles(prev => prev.map(f => 
              f.id === file.id 
                ? { ...f, progress: 100, status: 'completed' as const }
                : f
            ));
            
            onUploadProgress?.({
              filename: file.name,
              progress: 100,
              status: 'completed'
            });
            
            resolve();
          } else {
            const error = `Upload failed: ${xhr.statusText}`;
            
            setFiles(prev => prev.map(f => 
              f.id === file.id 
                ? { ...f, status: 'error' as const, error }
                : f
            ));
            
            onUploadProgress?.({
              filename: file.name,
              progress: 0,
              status: 'error',
              error
            });
            
            reject(new Error(error));
          }
        });

        xhr.addEventListener('error', () => {
          const error = 'Network error during upload';
          
          setFiles(prev => prev.map(f => 
            f.id === file.id 
              ? { ...f, status: 'error' as const, error }
              : f
          ));
          
          onUploadProgress?.({
            filename: file.name,
            progress: 0,
            status: 'error',
            error
          });
          
          reject(new Error(error));
        });

        xhr.open('POST', `${API_BASE_URL}/assets/upload`);
        
        if (token) {
          xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }
        
        xhr.send(formData);
      });
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const uploadAllFiles = async () => {
    setIsUploading(true);
    
    const filesToUpload = files.filter(f => f.status === 'pending');
    const uploadPromises = filesToUpload.map(uploadFile);
    
    try {
      await Promise.all(uploadPromises);
      
      const completedAssets: UploadedAsset[] = files
        .filter(f => f.status === 'completed')
        .map(f => ({
          id: f.id,
          filename: f.name,
          url: f.preview || '',
          type: f.type,
          size: f.size
        }));
      
      onUploadComplete?.(completedAssets);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Check className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'uploading':
        return <Loader className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return <Cloud className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragOver 
            ? 'border-pink-400 bg-pink-50' 
            : 'border-gray-300 hover:border-pink-300 hover:bg-pink-50'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Drop files here or click to upload
        </h3>
        <p className="text-gray-600 mb-4">
          Support for images and videos up to {maxFileSize}MB
        </p>
        
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition-colors"
        >
          Choose Files
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          multiple={allowMultiple}
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">
            Selected Files ({files.length})
          </h4>
          
          {files.map((file) => {
            const FileIcon = getFileIcon(file);
            
            return (
              <div
                key={file.id}
                className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg"
              >
                {/* File Preview/Icon */}
                <div className="flex-shrink-0">
                  {file.preview ? (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                      <FileIcon className="w-6 h-6 text-gray-500" />
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(file.size)}
                  </p>
                  
                  {file.status === 'uploading' && (
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-pink-600 h-2 rounded-full transition-all"
                          style={{ width: `${file.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {file.progress}% uploaded
                      </p>
                    </div>
                  )}
                  
                  {file.status === 'error' && file.error && (
                    <p className="text-sm text-red-600 mt-1">{file.error}</p>
                  )}
                </div>

                {/* Status & Actions */}
                <div className="flex items-center space-x-2">
                  {getStatusIcon(file.status)}
                  
                  <button
                    onClick={() => removeFile(file.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                    disabled={file.status === 'uploading'}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
          
          {/* Upload Button */}
          {files.some(f => f.status === 'pending') && (
            <button
              onClick={uploadAllFiles}
              disabled={isUploading}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 px-6 rounded-lg hover:from-pink-600 hover:to-rose-600 transition-all disabled:opacity-50"
            >
              {isUploading ? (
                <span className="flex items-center justify-center">
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Uploading...
                </span>
              ) : (
                `Upload ${files.filter(f => f.status === 'pending').length} Files`
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
