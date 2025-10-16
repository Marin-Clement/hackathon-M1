import {Component, inject, OnInit} from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonGrid, IonRow, IonCol, IonImg,
  IonButtons, IonButton, IonAlert,
} from '@ionic/angular/standalone';
import {PhotoService} from "../services/photo";
import {addIcons} from "ionicons";
import {camera, closeCircle, heart, heartOutline, trash, checkmarkCircle, ellipseOutline} from "ionicons/icons";
import {PhotoDetailModalComponent} from "../components/photo-detail-modal.component";
import {DatePipe} from "@angular/common";
import { App } from '@capacitor/app';
import { Camera } from '@capacitor/camera';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonFab, IonFabButton, IonIcon, IonGrid, IonRow, IonCol, IonImg, IonButtons, IonButton, IonAlert, PhotoDetailModalComponent, DatePipe, IonButtons],
})
export class Tab1Page implements OnInit {

  deleting = new Set<number>();
  isDetailOpen = false;
  selectedPhoto: import('../services/photo').UserPhoto | null = null;

  // Multi-select state
  selectionMode = false;
  selected = new Set<string>(); // store by filepath for robustness
  private pressTimer: any = null;
  private pressThreshold = 450; // ms

  // Permission alert state
  permAlertOpen = false;
  alertButtons: any[] = [
    { text: 'Annuler', role: 'cancel' },
    { text: 'Ouvrir les réglages', handler: () => this.openAppSettings() }
  ];

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  public photoService = inject(PhotoService);

  constructor() {
    addIcons({camera, closeCircle, heart, heartOutline, trash, checkmarkCircle, ellipseOutline});
  }

  async addPhotoToGallery() {
    const ok = await this.ensureCameraPermissions();
    if (!ok) { this.permAlertOpen = true; return; }
    await this.photoService.addNewToGallery();
  }

  openDetail(photo: import('../services/photo').UserPhoto) {
    if (this.selectionMode) {
      this.toggleSelect(photo);
      return;
    }
    this.selectedPhoto = photo;
    this.isDetailOpen = true;
  }

  closeDetail() {
    this.isDetailOpen = false;
    this.selectedPhoto = null;
  }

  onLikeClick(event: Event, photo: any) {
    event.stopPropagation();
    if (this.selectionMode) {
      this.toggleSelect(photo);
      return;
    }
    this.photoService.toggleLike(photo);
  }

  onDeleteClick(event: Event, photo: any, index: number) {
    event.stopPropagation();
    if (this.selectionMode) {
      this.toggleSelect(photo);
      return;
    }
    this.deletePhoto(photo, index);
  }

  deletePhoto(photo: any, index: number) {
    // Trigger scale-down animation by marking this index as deleting
    this.deleting.add(index);
    // Wait for the CSS animation to finish before actually deleting
    setTimeout(() => {
      this.photoService.deletePicture(photo, index);
      this.deleting.delete(index);
    }, 200);
  }

  // Long press handlers
  onPressStart(event: Event, photo: import('../services/photo').UserPhoto) {
    event.stopPropagation();
    if (this.selectionMode) return;
    this.clearPressTimer();
    this.pressTimer = setTimeout(() => {
      this.selectionMode = true;
      this.selected.clear();
      this.toggleSelect(photo);
    }, this.pressThreshold);
  }

  onPressEnd() {
    this.clearPressTimer();
  }

  private clearPressTimer() {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  toggleSelect(photo: import('../services/photo').UserPhoto) {
    const id = photo.filepath;
    if (this.selected.has(id)) this.selected.delete(id); else this.selected.add(id);
    // If none selected, exit selection mode
    if (this.selectionMode && this.selected.size === 0) {
      this.selectionMode = false;
    }
  }

  cancelSelection() {
    this.selectionMode = false;
    this.selected.clear();
  }

  async deleteSelected() {
    if (!this.selectionMode || this.selected.size === 0) return;
    const filepaths = Array.from(this.selected);
    // Optional: play deleting animation on currently visible tiles by index
    // We can’t reliably map filepaths to indices after sort, so skip per-item animation for bulk
    await this.photoService.deleteMany(filepaths);
    this.cancelSelection();
  }

  // Permissions helpers
  private async ensureCameraPermissions(): Promise<boolean> {
    try {
      const status = await Camera.checkPermissions();
      let cameraOk = status.camera === 'granted';
      let photosOk = status.photos === 'granted' || (status.photos as any) === 'limited';
      if (cameraOk && photosOk) return true;

      const req = await Camera.requestPermissions({ permissions: ['camera', 'photos'] as any });
      cameraOk = req.camera === 'granted';
      photosOk = req.photos === 'granted' || (req.photos as any) === 'limited';
      return cameraOk && photosOk;
    } catch (e) {
      // If anything goes wrong, fall back to showing the alert
      return false;
    }
  }

  openAppSettings() {
    try {
      window.open('app-settings:', '_system');
    } catch (e) {
      console.error('Could not open app settings:', e);
    }
    this.permAlertOpen = false;
  }

  protected readonly screenLeft = screenLeft;
}
