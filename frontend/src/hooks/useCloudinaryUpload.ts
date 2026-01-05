'use client';

import { useState, useCallback } from 'react';

interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  size: number;
}

interface UseCloudinaryUploadOptions {
  folder?: string;
  maxSizeMB?: number;
  acceptedTypes?: string[];
  onSuccess?: (result: UploadResult) => void;
  onError?: (error: string) => void;
}

interface UseCloudinaryUploadReturn {
  upload: (file: File) => Promise<UploadResult | null>;
  uploading: boolean;
  error: string | null;
  clearError: () => void;
  validateFile: (file: File) => string | null;
}

export function useCloudinaryUpload(options: UseCloudinaryUploadOptions = {}): UseCloudinaryUploadReturn {
  const {
    folder = 'blog-images',
    maxSizeMB = 5,
    acceptedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    onSuccess,
    onError
  } = options;

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (!acceptedTypes.includes(file.type)) {
      return `File type not supported. Please upload: ${acceptedTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')}`;
    }

    // Check file size
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return `File size too large. Maximum size is ${maxSizeMB}MB`;
    }

    return null;
  }, [acceptedTypes, maxSizeMB]);

  const upload = useCallback(async (file: File): Promise<UploadResult | null> => {
    // Clear previous error
    setError(null);

    // Validate file
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      onError?.(validationError);
      return null;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);

      // Add auth token if available
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers: HeadersInit = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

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

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Upload failed');
      }

      const uploadResult: UploadResult = {
        url: result.data.url,
        publicId: result.data.publicId,
        width: result.data.width,
        height: result.data.height,
        format: result.data.format,
        size: result.data.size
      };

      onSuccess?.(uploadResult);
      return uploadResult;

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      onError?.(errorMessage);
      return null;
    } finally {
      setUploading(false);
    }
  }, [folder, validateFile, onSuccess, onError]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    upload,
    uploading,
    error,
    clearError,
    validateFile
  };
}