/**
 * File upload validation and utilities
 */

export const MAX_FILE_SIZE = 12 * 1024 * 1024 // 12MB
export const ACCEPTED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/heic",
  "image/heif",
]

export interface FileValidationResult {
  valid: boolean
  error?: string
}

/**
 * Validate a file for upload
 */
export function validateFile(file: File): FileValidationResult {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `Datei ist zu groß. Maximale Größe: ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
    }
  }

  // Check file type
  if (!ACCEPTED_TYPES.includes(file.type)) {
    // Fallback: check extension for cases where MIME type might not be set
    const extension = file.name.split(".").pop()?.toLowerCase()
    const validExtensions = ["pdf", "jpg", "jpeg", "png", "heic", "heif"]
    
    if (!extension || !validExtensions.includes(extension)) {
      return {
        valid: false,
        error: "Nicht unterstütztes Format. Bitte PDF oder Bild (JPG/PNG) verwenden.",
      }
    }
  }

  return { valid: true }
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
