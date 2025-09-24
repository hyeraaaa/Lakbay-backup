/**
 * Utility functions for handling image URLs
 */

/**
 * Constructs a full image URL by combining the API base URL with the image path
 * @param imagePath - The relative image path from the API (e.g., "/uploads/filename.jpg")
 * @returns The full URL to the image
 */
export const getImageUrl = (imagePath: string | undefined | null): string => {
  if (!imagePath) return "";
  
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';
  
  // If the path already starts with http/https, return as is
  if (imagePath.startsWith('http')) return imagePath;
  
  // Otherwise, combine with API base URL
  return `${apiBaseUrl}${imagePath}`;
};

/**
 * Gets the primary image from an array of vehicle images
 * @param images - Array of vehicle images
 * @returns The primary image or the first image if no primary is set
 */
export const getPrimaryImage = (images: any[] | undefined): any => {
  if (!images || images.length === 0) return null;
  return images.find(img => img.is_primary) || images[0];
};

/**
 * Gets the full URL for the primary image of a vehicle
 * @param vehicle - Vehicle object with vehicle_images array
 * @returns The full URL to the primary image, or empty string if no image
 */
export const getVehiclePrimaryImageUrl = (vehicle: any): string => {
  const primaryImage = getPrimaryImage(vehicle?.vehicle_images);
  return getImageUrl(primaryImage?.url);
};



