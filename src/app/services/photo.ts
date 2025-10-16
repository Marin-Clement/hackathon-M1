import {inject, Injectable} from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Preferences } from '@capacitor/preferences';
import { GeolocationService } from './geolocation';

@Injectable({
  providedIn: 'root'
})
export class PhotoService {

  public photos: UserPhoto[] = [];
  private PHOTO_STORAGE: string = 'photos';

  private geolocationService = inject(GeolocationService);

  public async addNewToGallery() {
    // Take a photo
    const capturedPhoto = await Camera.getPhoto({
      resultType: CameraResultType.Uri, // file-based data; provides best performance
      source: CameraSource.Camera, // automatically take a new photo with the camera
      quality: 100 // highest quality (0 to 100)
    });

    // Get current position (may be null if not available)
    const position = await this.geolocationService.getCurrentPosition();

    // Save the picture and add it to photo collection
    const savedImageFile = await this.savePicture(capturedPhoto, position);
    this.photos.unshift(savedImageFile);

    Preferences.set({
      key: this.PHOTO_STORAGE,
      value: JSON.stringify(this.photos),
    });
  }

  private async savePicture(
    photo: Photo,
    position: { latitude: number, longitude: number } | null
  ): Promise<UserPhoto> {
    // Convert photo to base64 format, required by Filesystem API to save
    const base64Data = await this.readAsBase64(photo);

    // Write the file to the data directory
    const fileName = Date.now() + '.jpeg';

    const savedFile = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Data
    });

    // Use webPath to display the new image instead of base64 since it's
    // already loaded into memory
    return {
      filepath: fileName,
      webviewPath: photo.webPath,
      dateTimeTaken: new Date(),
      coordinates: position ?? { latitude: 0, longitude: 0 },
      placeName: '',
      liked: false
    };
  }

  public async loadSaved() {
    // Retrieve cached photo array data
    const { value } = await Preferences.get({ key: this.PHOTO_STORAGE });
    this.photos = (value ? JSON.parse(value) : []) as UserPhoto[];

    // Display the photo by reading into base64 format
    for (let photo of this.photos) {
      // Backfill defaults for newly added fields and normalize types
      if (typeof (photo as any).dateTimeTaken === 'string') {
        photo.dateTimeTaken = new Date((photo as any).dateTimeTaken);
      }
      if (!(photo as any).coordinates) {
        photo.coordinates = { latitude: 0, longitude: 0 };
      }
      if (photo.placeName === undefined || photo.placeName === null) {
        photo.placeName = '';
      }
      if (typeof (photo as any).liked !== 'boolean') {
        photo.liked = false;
      }

      // Read each saved photo's data from the Filesystem
      const readFile = await Filesystem.readFile({
        path: photo.filepath,
        directory: Directory.Data,
      });

      // Web platform only: Load the photo as base64 data
      photo.webviewPath = `data:image/jpeg;base64,${readFile.data}`;
    }

    // Ensure liked photos appear first
    this.sortPhotos();
  }

  private async readAsBase64(photo: Photo) {
    // Fetch the photo, read as a blob, then convert to base64 format
    const response = await fetch(photo.webPath!);
    const blob = await response.blob();

    return await this.convertBlobToBase64(blob) as string;
  }

  private convertBlobToBase64 = (blob: Blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      resolve(reader.result);
    };
    reader.readAsDataURL(blob);
  });

  private sortPhotos() {
    // Sort liked photos to the top; keep relative order for items with same liked value (stable sort in modern engines)
    this.photos.sort((a, b) => Number(b.liked) - Number(a.liked));
  }

  public async toggleLike(photo: UserPhoto) {
    photo.liked = !photo.liked;
    this.sortPhotos();
    await Preferences.set({
      key: this.PHOTO_STORAGE,
      value: JSON.stringify(this.photos),
    });
  }

  public async deletePicture(photo: UserPhoto, position: number) {
    try {
      await Filesystem.deleteFile({
        path: photo.filepath,
        directory: Directory.Data,
      });
    } catch (e) {
      // ignore error if file does not exist
    }

    // Remove from the photos array
    this.photos.splice(position, 1);

    // Persist the updated photo array
    await Preferences.set({
      key: this.PHOTO_STORAGE,
      value: JSON.stringify(this.photos),
    });
  }

  // Bulk delete by filepaths, robust to order and index shifts
  public async deleteMany(filepaths: string[]) {
    const set = new Set(filepaths);
    // Delete files best-effort
    for (const p of this.photos) {
      if (set.has(p.filepath)) {
        try {
          await Filesystem.deleteFile({ path: p.filepath, directory: Directory.Data });
        } catch {}
      }
    }
    // Filter photos array
    this.photos = this.photos.filter(p => !set.has(p.filepath));
    // Persist
    await Preferences.set({
      key: this.PHOTO_STORAGE,
      value: JSON.stringify(this.photos),
    });
  }
}

export interface UserPhoto {
  filepath: string;
  webviewPath?: string;
  dateTimeTaken: Date;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  placeName: string;
  liked: boolean;
}
