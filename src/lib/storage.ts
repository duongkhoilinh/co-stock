import { supabase } from './supabase';
import { dataUrlBase64, dataUrlMime } from '../utils/image';

export const STORAGE_BUCKET =
  (import.meta.env.VITE_SUPABASE_STORAGE_BUCKET as string | undefined)?.trim() ||
  'co-inventory';

function dataUrlToBlob(dataUrl: string): Blob {
  const mime = dataUrlMime(dataUrl);
  const b64 = dataUrlBase64(dataUrl);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function extFromMime(mime: string): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

/** True if value is a remote photo URL (not a local data URL). */
export function isRemotePhotoUrl(value: string | null | undefined): boolean {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}

/** Extract storage object path from a public/signed URL for our bucket, if possible. */
export function storagePathFromPublicUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const marker = `/object/public/${STORAGE_BUCKET}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx >= 0) {
      return decodeURIComponent(parsed.pathname.slice(idx + marker.length));
    }
    const signedMarker = `/object/sign/${STORAGE_BUCKET}/`;
    const signedIdx = parsed.pathname.indexOf(signedMarker);
    if (signedIdx >= 0) {
      const rest = parsed.pathname.slice(signedIdx + signedMarker.length);
      return decodeURIComponent(rest.split('?')[0] || rest);
    }
  } catch {
    return null;
  }
  return null;
}

/** Upload a compressed data-URL photo; returns the public URL. */
export async function uploadItemPhoto(itemId: string, dataUrl: string): Promise<string> {
  const mime = dataUrlMime(dataUrl);
  const ext = extFromMime(mime);
  const path = `${itemId}/${Date.now()}.${ext}`;
  const blob = dataUrlToBlob(dataUrl);

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, {
    contentType: mime,
    upsert: false,
    cacheControl: '3600',
  });

  if (error) {
    throw new Error(`Upload ảnh thất bại: ${error.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Không lấy được URL ảnh sau khi upload.');
  }
  return data.publicUrl;
}

export async function deleteStoredPhoto(photoUrl: string | null | undefined): Promise<void> {
  if (!photoUrl || !isRemotePhotoUrl(photoUrl)) return;
  const path = storagePathFromPublicUrl(photoUrl);
  if (!path) return;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path]);
  if (error) {
    console.warn('[storage] Không xóa được ảnh cũ:', error.message);
  }
}

/**
 * Persist photo for an item: upload new data URLs, keep existing remote URLs,
 * clear + delete when removed.
 */
export async function resolvePhotoForSave(
  itemId: string,
  nextPhoto: string | undefined,
  previousPhoto?: string | null,
): Promise<string | null> {
  if (!nextPhoto) {
    if (previousPhoto) await deleteStoredPhoto(previousPhoto);
    return null;
  }

  if (isRemotePhotoUrl(nextPhoto)) {
    return nextPhoto;
  }

  if (nextPhoto.startsWith('data:image')) {
    const uploaded = await uploadItemPhoto(itemId, nextPhoto);
    if (previousPhoto && previousPhoto !== uploaded) {
      await deleteStoredPhoto(previousPhoto);
    }
    return uploaded;
  }

  return previousPhoto ?? null;
}
