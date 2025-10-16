import {Component, inject, AfterViewInit} from '@angular/core';
import {IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner, IonModal, IonButtons, IonButton, IonImg, IonAlert} from '@ionic/angular/standalone';
import {GeolocationService} from "../services/geolocation";
import {MapService} from "../services/map";
import {PhotoService, UserPhoto} from "../services/photo";
import {DatePipe} from '@angular/common';
import {PhotoDetailModalComponent} from "../components/photo-detail-modal.component";

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner, PhotoDetailModalComponent, PhotoDetailModalComponent, IonAlert]
})
export class Tab2Page implements AfterViewInit {

  private geolocationService = inject(GeolocationService);
  private mapService = inject(MapService);
  protected photoService = inject(PhotoService);

  protected mapLoaded = false;
  protected isDetailOpen = false;
  protected selectedPhoto: UserPhoto | null = null;

  // Permission alert state for location
  protected locAlertOpen = false;
  protected locAlertButtons: any[] = [
    { text: 'Annuler', role: 'cancel' },
    { text: 'Ouvrir les réglages', handler: () => this.openAppSettings() }
  ];

  constructor() {}

  async ngAfterViewInit() {
    // Ensure photos are loaded
    await this.photoService.loadSaved();

    const position = await this.geolocationService.getCurrentPosition();
    if (position) {
      await this.mapService.initMap('map', position.latitude, position.longitude);
      // Add clustered photo points with click to open detail
      this.mapService.addPhotoCluster(this.photoService.photos, (filepath: string) => {
        const photo = this.photoService.photos.find(p => p.filepath === filepath) || null;
        if (photo) {
          this.openDetail(photo);
        }
      });
      this.mapLoaded = true;
    } else {
      // Show a permission/info alert to help user enable location
      this.locAlertOpen = true;
      console.log('No position found');
    }
  }

  openDetail(photo: UserPhoto) {
    this.selectedPhoto = photo;
    this.isDetailOpen = true;
  }

  closeDetail() {
    this.isDetailOpen = false;
    this.selectedPhoto = null;
  }

  openAppSettings() {
    try {
      window.open('app-settings:', '_system');
    } catch (e) {
      console.error('Could not open app settings:', e);
    }
    this.locAlertOpen = false;
  }
}
