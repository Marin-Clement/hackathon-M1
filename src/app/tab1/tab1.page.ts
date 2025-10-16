import {Component, inject, OnInit} from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonGrid, IonRow, IonCol, IonImg, IonModal, IonButton, IonButtons
} from '@ionic/angular/standalone';
import {PhotoService} from "../services/photo";
import {addIcons} from "ionicons";
import {camera, closeCircle, heart, heartOutline} from "ionicons/icons";
import {DatePipe} from '@angular/common';
import {PhotoDetailModalComponent} from "../components/photo-detail-modal.component";

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonFab, IonFabButton, IonIcon, IonGrid, IonRow, IonCol, IonImg, IonModal, IonButton, IonButtons, DatePipe, PhotoDetailModalComponent],
})
export class Tab1Page implements OnInit {

  deleting = new Set<number>();
  isDetailOpen = false;
  selectedPhoto: import('../services/photo').UserPhoto | null = null;

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  public photoService = inject(PhotoService);

  constructor() {
    addIcons({camera, closeCircle, heart, heartOutline});
  }

  addPhotoToGallery() {
    this.photoService.addNewToGallery();
  }

  openDetail(photo: import('../services/photo').UserPhoto) {
    this.selectedPhoto = photo;
    this.isDetailOpen = true;
  }

  closeDetail() {
    this.isDetailOpen = false;
    this.selectedPhoto = null;
  }

  onLikeClick(event: Event, photo: any) {
    event.stopPropagation();
    this.photoService.toggleLike(photo);
  }

  onDeleteClick(event: Event, photo: any, index: number) {
    event.stopPropagation();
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

  protected readonly screenLeft = screenLeft;
}
