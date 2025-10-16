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
import {camera} from "ionicons/icons";

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonFab, IonFabButton, IonIcon, IonGrid, IonRow, IonCol, IonImg],
})
export class Tab1Page implements OnInit {

  async ngOnInit() {
    await this.photoService.loadSaved();
  }

  public photoService = inject(PhotoService);

  constructor() {
    addIcons({camera});
  }

  addPhotoToGallery() {
    this.photoService.addNewToGallery();
  }
}
