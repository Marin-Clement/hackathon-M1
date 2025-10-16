import {Component, inject, AfterViewInit} from '@angular/core';
import {IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner} from '@ionic/angular/standalone';
import {GeolocationService} from "../services/geolocation";
import {MapService} from "../services/map";

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner]
})
export class Tab2Page implements AfterViewInit {

  private geolocationService = inject(GeolocationService);
  private mapService = inject(MapService);

  protected mapLoaded = false;

  constructor() {}

  async ngAfterViewInit() {
    const position = await this.geolocationService.getCurrentPosition();
    if (position) {
      await this.mapService.initMap('map', position.latitude, position.longitude);
      this.mapLoaded = true;
    } else {
      console.log('No position found');
    }
  }
}
