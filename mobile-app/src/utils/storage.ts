import * as FileSystem from 'expo-file-system/legacy';
import { supabase } from '../lib/supabase';

/**
 * Upload an image to Supabase Storage
 * @param uri - Local file URI from expo-image-picker
 * @param folder - Optional folder path within the bucket (e.g., 'employees', 'profile')
 * @returns Public URL of the uploaded image
 */
export const uploadImage = async (
  uri: string,
  folder?: string
): Promise<string> => {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 15);
    const fileName = folder 
      ? `${folder}/${timestamp}-${randomStr}.jpg`
      : `${timestamp}-${randomStr}.jpg`;

    // Read the file as base64
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Convert base64 to ArrayBuffer
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('Images')
      .upload(fileName, byteArray, {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (error) {
      console.error('Error uploading image:', error);
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('Images')
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (error) {
    console.error('Error in uploadImage:', error);
    throw error;
  }
};

/**
 * Upload a document to Supabase Storage
 * @param uri - Local file URI from expo-document-picker
 * @param fileName - Original file name
 * @param mimeType - MIME type of the file
 * @param folder - Optional folder path within the bucket (e.g., 'employees', 'invoices')
 * @returns Public URL of the uploaded document (bucket is public)
 */
export const uploadDocument = async (
  uri: string,
  fileName: string,
  mimeType: string,
  folder?: string
): Promise<string> => {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 15);
    const fileExtension = fileName.split('.').pop() || 'pdf';
    const uniqueFileName = folder
      ? `${folder}/${timestamp}-${randomStr}.${fileExtension}`
      : `${timestamp}-${randomStr}.${fileExtension}`;

    // Read the file as base64
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Convert base64 to Uint8Array
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('Documents')
      .upload(uniqueFileName, byteArray, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      console.error('Error uploading document:', error);
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('Documents')
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (error) {
    console.error('Error in uploadDocument:', error);
    throw error;
  }
};

/**
 * Delete a file from Supabase Storage
 * @param bucket - Bucket name ('images' or 'documents')
 * @param filePath - Path to the file in the bucket
 */
export const deleteFile = async (
  bucket: 'Images' | 'Documents',
  filePath: string
): Promise<void> => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([filePath]);

    if (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in deleteFile:', error);
    throw error;
  }
};
