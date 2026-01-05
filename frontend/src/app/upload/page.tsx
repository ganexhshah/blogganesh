'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Upload, Image as ImageIcon, Copy, Trash2, Download } from 'lucide-react';
import { PhotoUploadCloudinary } from '@/components/ui/photo-upload-cloudinary';

interface UploadedImage {
  id: string;
  url: string;
  publicId: string;
  uploadedAt: Date;
  name: string;
}

export default function PhotoUploadPage() {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const handleUploadComplete = (url: string, publicId: string) => {
    const newImage: UploadedImage = {
      id: Math.random().toString(36).substr(2, 9),
      url,
      publicId,
      uploadedAt: new Date(),
      name: `Image ${uploadedImages.length + 1}`
    };
    
    setUploadedImages(prev => [newImage, ...prev]);
    setError(null);
  };

  const handleUploadError = (errorMessage: string) => {
    setError(errorMessage);
  };

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

  const removeImage = (id: string) => {
    setUploadedImages(prev => prev.filter(img => img.id !== id));
  };

  const clearError = () => {
    setError(null);
  };

  const downloadImage = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Header */}
          <div className="mb-8">
            <Link 
              href="/" 
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                  Free Photo Upload
                </h1>
                <p className="text-lg text-gray-600">
                  Upload images to Cloudinary and get instant CDN URLs - No sign-up required!
                </p>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Free Service</span>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Upload Section */}
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Upload New Image
                  </h2>
                  
                  <PhotoUploadCloudinary
                    onUploadComplete={handleUploadComplete}
                    onUploadError={handleUploadError}
                    folder="public-uploads"
                    maxSizeMB={10}
                    placeholder="Upload your image to Cloudinary"
                    showPreview={true}
                  />
                  
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="text-sm font-semibold text-blue-800 mb-2">
                      Features:
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• No registration required</li>
                      <li>• Instant CDN URLs</li>
                      <li>• Automatic optimization</li>
                      <li>• Global delivery</li>
                      <li>• Up to 10MB per image</li>
                      <li>• JPEG, PNG, WebP support</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Uploaded Images Section */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Your Uploaded Images ({uploadedImages.length})
                </h2>
                {uploadedImages.length > 0 && (
                  <button
                    onClick={() => setUploadedImages([])}
                    className="text-sm text-red-600 hover:text-red-700 transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {uploadedImages.length === 0 ? (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
                  <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No images uploaded yet
                  </h3>
                  <p className="text-gray-600">
                    Upload your first image to get started with free Cloudinary CDN URLs
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {uploadedImages.map((image) => (
                    <div key={image.id} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                      <div className="relative">
                        <img
                          src={image.url}
                          alt={image.name}
                          className="w-full h-48 object-cover"
                        />
                        <button
                          onClick={() => removeImage(image.id)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-medium text-gray-900">{image.name}</h3>
                          <span className="text-xs text-gray-500">
                            {image.uploadedAt.toLocaleTimeString()}
                          </span>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-gray-700 block mb-1">
                              Cloudinary URL:
                            </label>
                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                value={image.url}
                                readOnly
                                className="flex-1 text-xs font-mono bg-gray-50 border border-gray-200 rounded px-2 py-1.5 text-gray-700"
                              />
                              <button
                                onClick={() => copyToClipboard(image.url)}
                                className={`px-3 py-1.5 text-xs rounded transition-colors ${
                                  copiedUrl === image.url
                                    ? 'bg-green-600 text-white'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                              >
                                {copiedUrl === image.url ? (
                                  'Copied!'
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3 inline mr-1" />
                                    Copy
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div className="text-xs text-gray-500">
                              Public ID: {image.publicId}
                            </div>
                            <button
                              onClick={() => downloadImage(image.url, image.name)}
                              className="text-xs text-gray-600 hover:text-gray-800 transition-colors flex items-center"
                            >
                              <Download className="w-3 h-3 mr-1" />
                              Download
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Usage Instructions */}
          <div className="mt-12 bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              How to Use Your Cloudinary URLs
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-gray-800 mb-2">In HTML</h4>
                <code className="text-xs bg-white border rounded p-2 block text-gray-700">
                  &lt;img src="your-cloudinary-url" alt="description" /&gt;
                </code>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2">In Markdown</h4>
                <code className="text-xs bg-white border rounded p-2 block text-gray-700">
                  ![Alt text](your-cloudinary-url)
                </code>
              </div>
              <div>
                <h4 className="font-medium text-gray-800 mb-2">In CSS</h4>
                <code className="text-xs bg-white border rounded p-2 block text-gray-700">
                  background-image: url('your-cloudinary-url');
                </code>
              </div>
            </div>
            
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="text-sm font-semibold text-yellow-800 mb-2">
                💡 Pro Tip:
              </h4>
              <p className="text-sm text-yellow-700">
                These URLs are permanent and globally cached. Perfect for websites, blogs, documentation, and any project that needs reliable image hosting.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white shrink-0 border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-500 text-center sm:text-left">
              © 2025 All rights reserved. | Made with ❤️ by{' '}
              <Link href="/about" className="text-gray-700 hover:underline">
                Ganesh Shah
              </Link>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <Link href="/blog" className="hover:text-gray-900 transition-colors">
                Blog
              </Link>
              <Link href="/about" className="hover:text-gray-900 transition-colors">
                About
              </Link>
              <span className="text-green-600 font-medium">Free Upload Tool</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}