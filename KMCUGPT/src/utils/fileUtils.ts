/**
 * File Upload and Management Utilities
 */

import type { Attachment } from '../types';

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const ALLOWED_FILE_TYPES = [
    ...ALLOWED_IMAGE_TYPES,
    'application/pdf',
    'text/plain',
    'application/json',
];

/**
 * Validate file size
 */
export function validateFileSize(file: File): boolean {
    return file.size <= MAX_FILE_SIZE;
}

/**
 * Validate file type
 */
export function validateFileType(file: File): boolean {
    return ALLOWED_FILE_TYPES.includes(file.type);
}

/**
 * Check if file is an image
 */
export function isImageFile(file: File): boolean {
    return ALLOWED_IMAGE_TYPES.includes(file.type);
}

/**
 * Convert file to base64 data URL
 */
export function fileToDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Convert file to attachment object
 */
export async function fileToAttachment(file: File): Promise<Attachment> {
    const dataURL = await fileToDataURL(file);
    
    return {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: isImageFile(file) ? 'image' : 'file',
        name: file.name,
        url: dataURL,
        size: file.size,
    };
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Compress image if too large
 */
export function compressImage(file: File, maxWidth: number = 1024): Promise<Blob> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Could not get canvas context'));
                    return;
                }
                
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('Could not compress image'));
                        }
                    },
                    file.type,
                    0.9
                );
            };
            
            img.onerror = reject;
            img.src = e.target?.result as string;
        };
        
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Handle file selection from input
 */
export async function handleFileSelect(
    event: Event | React.ChangeEvent<HTMLInputElement>
): Promise<Attachment[]> {
    const target = event.target as HTMLInputElement;
    const files = target.files;
    
    if (!files || files.length === 0) {
        return [];
    }
    
    const attachments: Attachment[] = [];
    const errors: string[] = [];
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!validateFileType(file)) {
            errors.push(`${file.name}: 지원하지 않는 파일 형식입니다.`);
            continue;
        }
        
        if (!validateFileSize(file)) {
            errors.push(`${file.name}: 파일 크기가 너무 큽니다 (최대 10MB).`);
            continue;
        }
        
        try {
            const attachment = await fileToAttachment(file);
            attachments.push(attachment);
        } catch (error) {
            errors.push(`${file.name}: 파일 처리 중 오류가 발생했습니다.`);
        }
    }
    
    if (errors.length > 0) {
        console.error('File upload errors:', errors);
        alert(errors.join('\n'));
    }
    
    return attachments;
}

/**
 * Download attachment
 */
export function downloadAttachment(attachment: Attachment): void {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
