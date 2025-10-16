import {Component, inject, OnInit} from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonGrid, IonRow, IonCol, IonImg
} from '@ionic/angular/standalone';
import {PhotoService} from "../services/photo";
import {addIcons} from "ionicons";
import {camera, closeCircle} from "ionicons/icons";

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonFab, IonFabButton, IonIcon, IonGrid, IonRow, IonCol, IonImg],
})
export class Tab1Page implements OnInit {

  deleting = new Set<number>();

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  public photoService = inject(PhotoService);

  constructor() {
    addIcons({camera, closeCircle});
  }

  addPhotoToGallery() {
    this.photoService.addNewToGallery();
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
}
