import React, { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { uploadProductImage } from '@/admin/lib/adminApi';

export interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  maxImages = 6,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadError(null);

    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        if (images.length + uploadedUrls.length >= maxImages) break;
        const file = files[i];
        // Compresses to WebP (max 1200px) and uploads to 'product-images' bucket
        const url = await uploadProductImage(file);
        uploadedUrls.push(url);
      }

      onChange([...images, ...uploadedUrls]);
    } catch (err: unknown) {
      console.warn('Image upload failed:', err);
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Failed to upload image. Please ensure you are logged in as admin.'
      );
    } finally {
      setIsUploading(false);
      // Reset input value so same file can be re-selected if desired
      e.target.value = '';
    }
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="font-heading text-sm font-semibold text-cocoa">
          Product Images (WebP Max 1200px)
        </label>
        <span className="text-xs font-semibold text-cocoa/60">
          {images.length} of {maxImages} images
        </span>
      </div>

      {uploadError && (
        <div className="rounded-2xl bg-[#F8D7DA] p-3 text-xs font-semibold text-[#721C24]">
          {uploadError}
        </div>
      )}

      {/* Images Grid */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
        {images.map((url, idx) => (
          <div
            key={url + idx}
            className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-sage-light p-1.5"
          >
            <img
              src={url}
              alt={`Product preview ${idx + 1}`}
              className="h-full w-full rounded-2xl object-contain"
            />
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="absolute right-1.5 top-1.5 flex h-8 w-8 min-h-[32px] min-w-[32px] items-center justify-center rounded-full bg-cocoa text-cream transition-transform hover:scale-110"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
            {idx === 0 && (
              <span className="absolute bottom-1 left-1 rounded-pill bg-forest px-2 py-0.5 text-[9px] font-bold text-cream">
                Cover
              </span>
            )}
          </div>
        ))}

        {/* Upload Trigger Button */}
        {images.length < maxImages && (
          <label className="relative flex aspect-square cursor-pointer select-none flex-col items-center justify-center rounded-3xl bg-sand p-2 text-center transition-colors hover:bg-peach-light/80">
            {isUploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-forest" />
            ) : (
              <>
                <Upload className="mb-1 h-6 w-6 text-forest" />
                <span className="text-[11px] font-bold text-cocoa">Add Image</span>
                <span className="text-[9px] text-cocoa/60">Auto WebP</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isUploading}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        )}
      </div>
    </div>
  );
};
