import React, { useState, useCallback } from 'react';
import { Upload, X, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface PhotoUploadProps {
  onPhotosUploaded: (photos: File[]) => void;
  maxFiles?: number;
  maxSizePerFile?: number; // in MB
  acceptedTypes?: string[];
}

interface UploadedPhoto {
  file: File;
  preview: string;
  status: 'uploading' | 'success' | 'error';
  id: string;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({
  onPhotosUploaded,
  maxFiles = 20,
  maxSizePerFile = 50,
  acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']
}) => {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  const validateFile = useCallback((file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return `Invalid file type. Accepted types: ${acceptedTypes.map(type => type.split('/')[1]).join(', ')}`;
    }
    
    if (file.size > maxSizePerFile * 1024 * 1024) {
      return `File size too large. Maximum size: ${maxSizePerFile}MB`;
    }
    
    return null;
  }, [acceptedTypes, maxSizePerFile]);

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const processFiles = useCallback((files: FileList) => {
    const fileArray = Array.from(files);
    
    if (photos.length + fileArray.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return;
    }

    const validFiles: File[] = [];
    const newPhotos: UploadedPhoto[] = [];

    fileArray.forEach(file => {
      const error = validateFile(file);
      
      if (error) {
        toast.error(`${file.name}: ${error}`);
        return;
      }

      validFiles.push(file);
      
      const photo: UploadedPhoto = {
        file,
        preview: URL.createObjectURL(file),
        status: 'success',
        id: generateId()
      };
      
      newPhotos.push(photo);
    });

    if (newPhotos.length > 0) {
      setPhotos(prev => [...prev, ...newPhotos]);
      onPhotosUploaded(validFiles);
      toast.success(`${newPhotos.length} photos added successfully`);
    }
  }, [photos.length, maxFiles, onPhotosUploaded, validateFile]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      processFiles(files);
    }
    // Reset input
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files) {
      processFiles(files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => {
      const updated = prev.filter(photo => photo.id !== id);
      const photo = prev.find(p => p.id === id);
      if (photo) {
        URL.revokeObjectURL(photo.preview);
      }
      return updated;
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
          ${isDragOver 
            ? 'border-pink-400 bg-pink-50 scale-102' 
            : 'border-gray-300 hover:border-pink-300 hover:bg-pink-50'
          }
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-4">
          <div className="flex justify-center">
            <Upload className={`w-12 h-12 ${isDragOver ? 'text-pink-500' : 'text-gray-400'}`} />
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900">
              Drop your wedding photos here
            </p>
            <p className="text-sm text-gray-500 mt-1">
              or click to browse your computer
            </p>
          </div>
          
          <div className="text-xs text-gray-400 space-y-1">
            <p>• Maximum {maxFiles} files</p>
            <p>• Up to {maxSizePerFile}MB per file</p>
            <p>• Supported formats: JPG, PNG, GIF</p>
          </div>
        </div>
      </div>

      {/* Photo Grid */}
      {photos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Uploaded Photos ({photos.length})
            </h3>
            <button
              onClick={() => {
                photos.forEach(photo => URL.revokeObjectURL(photo.preview));
                setPhotos([]);
              }}
              className="text-sm text-gray-500 hover:text-red-600 transition-colors"
            >
              Clear All
            </button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 shadow-sm">
                  <img
                    src={photo.preview}
                    alt="Upload preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Status Indicator */}
                <div className="absolute top-2 left-2">
                  {photo.status === 'uploading' && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                    </div>
                  )}
                  {photo.status === 'success' && (
                    <CheckCircle className="w-5 h-5 text-green-500 bg-white rounded-full" />
                  )}
                  {photo.status === 'error' && (
                    <AlertCircle className="w-5 h-5 text-red-500 bg-white rounded-full" />
                  )}
                </div>
                
                {/* Remove Button */}
                <button
                  onClick={() => removePhoto(photo.id)}
                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
                
                {/* File Info */}
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <p className="truncate">{photo.file.name}</p>
                  <p>{formatFileSize(photo.file.size)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
