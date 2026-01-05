'use client';

import { useState } from 'react';
import { PhotoUploadCloudinary } from '@/components/ui/photo-upload-cloudinary';

export function PhotoUploadExample() {
  const [uploadedImages, setUploadedImages] = useState<Array<{url: string, publicId: string}>>([]);
  const [error, setError] = useState<string | null>(null);

  const handleUploadComplete = (url: string, publicId: string) => {
    setUploadedImages(prev => [...prev, { url, publicId }]);
    setError(null);
    console.log('Upload completed:', { url, publicId });
  };

  const handleUploadError = (errorMessage: string) => {
    setError(errorMessage);
    console.error('Upload error:', errorMessage);
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Photo Upload with Cloudinary
        </h2>
        <p className="text-gray-600">
          Upload images and get Cloudinary URLs instantly
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="text-red-600 text-sm font-medium">
                Upload Error
              </div>
            </div>
            <button
              onClick={clearError}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              ✕
            </button>
          </div>
          <div className="text-red-700 text-sm mt-1">
            {error}
          </div>
        </div>
      )}

      {/* Upload Component */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Upload New Image
        </h3>
        <PhotoUploadCloudinary
          onUploadComplete={handleUploadComplete}
          onUploadError={handleUploadError}
          folder="blog-images"
          maxSizeMB={5}
          placeholder="Upload your image to Cloudinary"
          showPreview={true}
        />
      </div>

      {/* Uploaded Images Display */}
      {uploadedImages.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Uploaded Images ({uploadedImages.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {uploadedImages.map((image, index) => (
              <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                <img
                  src={image.url}
                  alt={`Uploaded ${index + 1}`}
                  className="w-full h-48 object-cover"
                />
                <div className="p-3 bg-gray-50">
                  <div className="text-sm font-medium text-gray-700 mb-2">
                    Cloudinary URL:
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={image.url}
                      readOnly
                      className="flex-1 text-xs font-mono bg-white border border-gray-200 rounded px-2 py-1"
                    />
                    <button
                      onClick={() => navigator.clipboard.writeText(image.url)}
                      className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    Public ID: {image.publicId}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Usage Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">
          How to use:
        </h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Click to select an image or drag and drop</li>
          <li>• Supports JPEG, PNG, WebP formats up to 5MB</li>
          <li>• Images are automatically uploaded to Cloudinary</li>
          <li>• Copy the generated URL to use in your content</li>
          <li>• Images are optimized automatically for web delivery</li>
        </ul>
      </div>
    </div>
  );
}