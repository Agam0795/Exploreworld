import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import app from './config';

export const storage = getStorage(app);

export const uploadFile = (
  path: string,
  blob: Blob,
  onProgress?: (progress: number) => void,
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, blob);

    task.on(
      'state_changed',
      snapshot => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      },
    );
  });
};

export const deleteFile = (path: string) =>
  deleteObject(ref(storage, path));

export const getFileUrl = (path: string) =>
  getDownloadURL(ref(storage, path));
