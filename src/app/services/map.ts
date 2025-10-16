import { Injectable } from '@angular/core';
import * as mapboxgl from "mapbox-gl";
import {environment} from "../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class MapService {
  map: mapboxgl.Map | undefined;
  style = 'mapbox://styles/mapbox/streets-v12';

  initMap(container: string, lat: number , lng: number) : Promise<void> {
    return new Promise((resolve, reject) => {
      this.map = new mapboxgl.Map({
        accessToken: environment.mapbox.accessToken,
        container,
        style: this.style,
        center: [lng, lat],
        zoom: 15,
      });

      this.map.on('load', () => {
        this.addMarker(lat, lng);
        resolve();
      })

      this.map.on('error', (error) => {
        reject(error);
      })
    });
  }

  addMarker(lat: number, lng: number) {
    new mapboxgl.Marker({color: 'red' })
    .setLngLat([lng, lat])
    .addTo(this.map!);
  }
}
