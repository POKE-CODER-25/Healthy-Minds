import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';

import { storage } from '@/config/firebase';

export type MealImageUploadResult = {
  imageUrl: string;
  imageStoragePath: string;
  uploadedAtIso: string;
};

export type MealImageAnalysisPlaceholder = {
  status: 'not-run';
  message: string;
};

export function getMealImageAnalysisPlaceholder(): MealImageAnalysisPlaceholder {
  return {
    status: 'not-run',
    message: 'AI image calorie detection is not enabled. Future vision API integration will analyze this saved image.',
  };
}

export async function uploadMealImage({
  uid,
  localUri,
  onProgress,
}: {
  uid: string;
  localUri: string;
  onProgress?: (progress: number) => void;
}): Promise<MealImageUploadResult> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const extension = getExtension(localUri);
  const imageStoragePath = `users/${uid}/meal-images/${Date.now()}.${extension}`;
  const storageReference = ref(storage, imageStoragePath);
  const uploadTask = uploadBytesResumable(storageReference, blob, {
    contentType: blob.type || `image/${extension}`,
  });

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = snapshot.totalBytes > 0 ? snapshot.bytesTransferred / snapshot.totalBytes : 0;
        onProgress?.(Math.round(progress * 100));
      },
      reject,
      async () => {
        const imageUrl = await getDownloadURL(uploadTask.snapshot.ref);
        resolve({
          imageUrl,
          imageStoragePath,
          uploadedAtIso: new Date().toISOString(),
        });
      },
    );
  });
}

export async function deleteMealImage(imageStoragePath: string) {
  await deleteObject(ref(storage, imageStoragePath));
}

function getExtension(uri: string) {
  const cleanUri = uri.split('?')[0];
  const extension = cleanUri.includes('.') ? cleanUri.split('.').pop()?.toLowerCase() : 'jpg';

  if (!extension || extension.length > 5) {
    return 'jpg';
  }

  return extension === 'jpeg' ? 'jpg' : extension;
}
