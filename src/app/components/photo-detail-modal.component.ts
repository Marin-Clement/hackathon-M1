import {Component, EventEmitter, Input, Output} from '@angular/core';
import {
  IonModal,
  IonButton,
  IonContent,
  IonImg
} from '@ionic/angular/standalone';
import {CommonModule, DatePipe} from '@angular/common';
import {UserPhoto} from '../services/photo';

@Component({
  selector: 'app-photo-detail-modal',
  standalone: true,
  imports: [CommonModule, IonModal, IonButton, IonContent, IonImg, DatePipe],
  template: `
    <ion-modal [isOpen]="isOpen" (didDismiss)="onDidDismiss()" cssClass="photo-modal">
      @if (photo) {
        <ion-content class="modern-modal" [fullscreen]="true">
          <section class="media">
            <ion-img [src]="photo.webviewPath"></ion-img>
            <div class="media-gradient"></div>
          </section>

          <section class="meta-card">
            <h2 class="title">Détails</h2>
            <div class="rows">
              <div class="row">
                <span class="icon">📅</span>
                <span class="label">Pris le</span>
                <span class="value">{{ photo.dateTimeTaken | date: 'EEEE d MMMM y, HH:mm' }}</span>
              </div>
              @if(photo.placeName) {
                <div class="row">
                  <span class="icon">📍</span>
                  <span class="label">Lieu</span>
                  <span class="value">{{ photo.placeName }}</span>
                </div>
              } @else {
                <div class="row">
                  <span class="icon">🌐</span>
                  <span class="label">Coordonnées</span>
                  <span class="value">{{ photo.coordinates.latitude.toFixed(5) }}, {{ photo.coordinates.longitude.toFixed(5) }}</span>
                </div>
              }
              <div class="badges">
                <span class="badge" [class.badge-liked]="photo.liked">{{ photo.liked ? "Aimée" : "Non aimée" }}</span>
              </div>
            </div>
            <ion-button expand="block" shape="round" class="primary-cta" (click)="requestClose()">Fermer</ion-button>
          </section>
        </ion-content>
      }
    </ion-modal>
  `,
  styles: [
    `
    /* Modal shell */
    .photo-modal {
      --width: 100% !important;
      --height: 100% !important;
      --border-radius: 0 !important;
      --background: transparent;
    }
    .photo-modal::part(backdrop) {
      backdrop-filter: blur(10px);
      background: color-mix(in oklab, var(--ion-background-color, #0b0b0b) 60%, transparent);
      opacity: 1 !important;
    }
    .photo-modal::part(content) {
      background: transparent;
    }

    /* Content layout */
    .modern-modal { --padding-start: 0; --padding-end: 0; --padding-top: 0; --padding-bottom: 24px; }

    .top-bar {
      position: fixed;
      top: env(safe-area-inset-top, 0);
      left: 0; right: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px 0;
      z-index: 10;
      pointer-events: none;
    }
    .grabber {
      width: 48px; height: 5px; border-radius: 999px;
      background: rgba(255,255,255,0.35);
      box-shadow: 0 1px 0 rgba(0,0,0,0.25) inset;
      pointer-events: none;
    }
    .close-btn {
      position: absolute; right: 16px; top: calc(env(safe-area-inset-top, 0) + 8px);
      width: 36px; height: 36px; border-radius: 18px;
      border: 1px solid rgba(255,255,255,0.25);
      background: rgba(255,255,255,0.08);
      backdrop-filter: blur(8px);
      color: var(--ion-text-color, #fff);
      font-size: 18px;
      line-height: 34px;
      text-align: center;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(0,0,0,0.25);
      transition: transform .15s ease, background .2s ease;
      pointer-events: auto;
    }
    .close-btn:active { transform: scale(0.95); }

    /* Media area */
    .media { position: relative; width: 100%; height: 58vh; overflow: hidden; background: #000; }
    .media ion-img { width: 100%; height: 100%; object-fit: contain; transform: scale(1); animation: zoomIn .4s ease both; }
    .media-gradient {
      position: absolute; left: 0; right: 0; bottom: 0; height: 120px;
      background: linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,.6) 100%);
      pointer-events: none;
    }

    /* Meta card (glassmorphism) */
    .meta-card {
      position: relative;
      margin: -24px 16px 0;
      padding: 16px;
      border-radius: 16px;
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.14);
      box-shadow: 0 8px 32px rgba(0,0,0,0.35);
      backdrop-filter: blur(10px);
      color: var(--ion-text-color, #fff);
    }
    .title { margin: 0 0 8px; font-size: 16px; font-weight: 600; opacity: .9; }
    .rows { display: grid; gap: 10px; margin-bottom: 12px; }
    .row { display: grid; grid-template-columns: 20px auto 1fr; align-items: center; gap: 8px; }
    .icon { filter: drop-shadow(0 1px 1px rgba(0,0,0,.4)); opacity: .9; }
    .label { opacity: .7; font-weight: 500; }
    .value { justify-self: end; opacity: .95; font-weight: 500; }

    .badges { display: flex; gap: 8px; margin-top: 4px; }
    .badge { padding: 4px 10px; border-radius: 999px; font-size: 12px; letter-spacing: .2px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); }
    .badge-liked { background: color-mix(in oklab, var(--ion-color-danger, #eb445a) 25%, transparent); border-color: color-mix(in oklab, var(--ion-color-danger, #eb445a) 45%, rgba(255,255,255,0.14)); }

    .primary-cta { margin-top: 14px; --border-radius: 12px; }

    @keyframes zoomIn { from { transform: scale(1.02); opacity: .7; } to { transform: scale(1); opacity: 1; } }

    /* Light theme tweaks */
    :host-context(.ios) .close-btn { border-color: rgba(0,0,0,0.08); background: rgba(255,255,255,0.7); color: #111; }
    @media (prefers-color-scheme: light) {
      .photo-modal::part(backdrop) { background: color-mix(in oklab, var(--ion-background-color, #f2f2f2) 60%, transparent); }
      .meta-card { background: rgba(255,255,255,0.6); border-color: rgba(0,0,0,0.06); color: #111; }
      .badge { background: rgba(0,0,0,0.04); border-color: rgba(0,0,0,0.08); }
    }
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
