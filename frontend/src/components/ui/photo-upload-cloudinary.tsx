'use client';

import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Check } from 'lucide-react';

interface PhotoUploadCloudinaryProps {
  onUploadComplete?: (url: string, publicId: string) => void;
  onUploadError?: (error: string) => void;
  folder?: string;
  maxSizeMB?: number;
  acceptedTypes?: string[];
  className?: string;
  placeholder?: string;
  showPreview?: boolean;
}

interface UploadResponse {
  success: boolean;
  data?: {
    url: string;
    publicId: string;
    width: number;
    height: number;
    format: string;
    bytes: number;
  };
  message?: string;
}

export function PhotoUploadCloudinary({
  onUploadComplete,
  onUploadError,
  folder = 'blog-images',
  maxSizeMB = 5,
  acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  className = '',
  placeholder = 'Click to upload or drag and drop',
  showPreview = true
}: PhotoUploadCloudinaryProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!acceptedTypes.includes(file.type)) {
      return `File type not supported. Please upload: ${acceptedTypes.join(', ')}`;
    }

    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size too large. Maximum size is ${maxSizeMB}MB`;
    }

    return null;
  };

  const uploadToCloudinary = async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);

    // Add auth token if available
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers: HeadersInit = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      // Try authenticated endpoint first, fallback to public endpoint
      let endpoint = '/api/upload/image';
      let response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers,
      });

      // If unauthorized, try public endpoint
      if (response.status === 401) {
        endpoint = '/api/upload/public';
        response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
        });
      }

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Upload error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Upload failed'
      };
    }
  };

  const handleFileSelect = async (file: File) => {
    // Validate file
    const validationError = validateFile(file);
    if (validationError) {
      onUploadError?.(validationError);
      return;
    }

    // Create preview
    if (showPreview) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    // Upload to Cloudinary
    setUploading(true);
    try {
      const result = await uploadToCloudinary(file);
      
      if (result.success && result.data) {
        setUploadedUrl(result.data.url);
        onUploadComplete?.(result.data.url, result.data.publicId);
      } else {
        onUploadError?.(result.message || 'Upload failed');
        setPreview(null);
      }
    } catch (error) {
      onUploadError?.(error instanceof Error ? error.message : 'Upload failed');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const clearUpload = () => {
    setPreview(null);
    setUploadedUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className={`w-full ${className}`}>
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes.join(',')}
        onChange={handleFileInputChange}
        className="hidden"
      />

      {!preview && !uploadedUrl ? (
        <div
          onClick={openFileDialog}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200
            ${dragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }
            ${uploading ? 'pointer-events-none opacity-50' : ''}
          `}
        >
          {uploading ? (
            <div className="flex flex-col items-center space-y-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <div className="text-sm text-gray-600">
                <div className="font-medium">Uploading to Cloudinary...</div>
                <div className="text-xs text-gray-500 mt-1">Please wait</div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Upload className="w-6 h-6 text-gray-400" />
              </div>
              <div className="text-sm text-gray-600">
                <div className="font-medium">{placeholder}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {acceptedTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')} up to {maxSizeMB}MB
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="relative">
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {preview && (
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-48 object-cover"
                />
                {uploading && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="text-white text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                      <div className="text-sm">Uploading...</div>
                    </div>
                  </div>
                )}
                {uploadedUrl && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>
            )}
            
            {uploadedUrl && (
              <div className="p-3 bg-gray-50 border-t">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ImageIcon className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700">
                      Uploaded to Cloudinary
                    </span>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(uploadedUrl)}
                    className="text-xs text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    Copy URL
                  </button>
                </div>
                <div className="mt-2 p-2 bg-white border rounded text-xs font-mono text-gray-600 break-all">
                  {uploadedUrl}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={clearUpload}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}