import {Component, EventEmitter, Input, Output} from '@angular/core';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonImg
} from '@ionic/angular/standalone';
import {CommonModule, DatePipe} from '@angular/common';
import {UserPhoto} from '../services/photo';

@Component({
  selector: 'app-photo-detail-modal',
  standalone: true,
  imports: [CommonModule, IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonImg, DatePipe],
  template: `
    <ion-modal [isOpen]="isOpen" (didDismiss)="onDidDismiss()" cssClass="photo-modal">
      @if (photo) {
        <ion-header>
          <ion-toolbar>
            <ion-title>Photo</ion-title>
            <ion-buttons slot="end">
              <ion-button (click)="requestClose()">Fermer</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content>
          <div class="photo-detail">
            <ion-img [src]="photo.webviewPath"></ion-img>
            <div class="meta">
              <div class="row"><strong>Pris le&nbsp;:</strong>&nbsp;{{ photo.dateTimeTaken | date: 'medium' }}</div>
              @if(photo.placeName) {
                <div class="row"><strong>Lieu&nbsp;:</strong>&nbsp;{{ photo.placeName }}</div>
              } @else {
                <div class="row"><strong>Coordonnées&nbsp;:</strong>&nbsp;{{ photo.coordinates.latitude.toFixed(5) }}, {{ photo.coordinates.longitude.toFixed(5) }}</div>
              }
              <div class="row"><strong>J'aime&nbsp;:</strong>&nbsp;{{ photo.liked ? 'Oui' : 'Non' }}</div>
            </div>
          </div>
        </ion-content>
      }
    </ion-modal>
  `,
  styles: [
    `
    .photo-modal {
      --width: 100% !important;
      --height: 100% !important;
      --border-radius: 0 !important;
    }
    .photo-detail { display: flex; flex-direction: column; height: 100%; }
    .photo-detail ion-img { width: 100%; max-height: 70vh; object-fit: contain; background: #000; }
    .photo-detail .meta { padding: 12px; font-size: 14px; }
    .photo-detail .row + .row { margin-top: 6px; }
    `
  ]
})
export class PhotoDetailModalComponent {
  @Input() isOpen = false;
  @Input() photo: UserPhoto | null = null;
  @Output() closed = new EventEmitter<void>();

  requestClose() {
    this.closed.emit();
  }

  onDidDismiss() {
    this.closed.emit();
  }
}
