import { Injectable } from '@angular/core';
import * as mapboxgl from "mapbox-gl";
import {environment} from "../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class MapService {
  map: mapboxgl.Map | undefined;
  style = 'mapbox://styles/mapbox/dark-v11';
  private clusterAdded = false;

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

  addClickableMarker(lat: number, lng: number, onClick: () => void, color: string = 'red') {
    const marker = new mapboxgl.Marker({ color })
      .setLngLat([lng, lat])
      .addTo(this.map!);
    marker.getElement().addEventListener('click', () => {
      onClick();
    });
    return marker;
  }

  // Add a clustered source/layers for a set of photos. Clicking a point triggers onPhotoClick.
  addPhotoCluster(photos: { filepath: string; coordinates: { latitude: number; longitude: number } }[], onPhotoClick: (filepath: string) => void) {
    if (!this.map) return;
    const map = this.map;

    // Build GeoJSON FeatureCollection
    const features = photos
      .filter(p => p.coordinates && (p.coordinates.latitude !== 0 || p.coordinates.longitude !== 0))
      .map(p => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [p.coordinates.longitude, p.coordinates.latitude]
        },
        properties: {
          filepath: p.filepath
        }
      }));

    const sourceId = 'photos';

    if (map.getSource(sourceId)) {
      // Update existing source data
      (map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features: features as any
      } as any);
      return;
    }

    map.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: features as any
      } as any,
      cluster: true,
      clusterMaxZoom: 14,
      clusterRadius: 50
    } as any);

    // Cluster circles
    map.addLayer({
      id: 'clusters',
      type: 'circle',
      source: sourceId,
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': [
          'step',
          ['get', 'point_count'],
          '#51bbd6',
          10,
          '#f1f075',
          30,
          '#f28cb1'
        ],
        'circle-radius': [
          'step',
          ['get', 'point_count'],
          15,
          10,
          20,
          30,
          25
        ]
      }
    } as any);

    // Cluster count labels
    map.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: sourceId,
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
        'text-size': 12
      }
    } as any);

    // Unclustered points
    map.addLayer({
      id: 'unclustered-point',
      type: 'circle',
      source: sourceId,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': '#ff7f50',
        'circle-radius': 8,
        'circle-stroke-width': 1,
        'circle-stroke-color': '#ffffff'
      }
    } as any);

    // Click cluster to zoom into it
    map.on('click', 'clusters', (e: any) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      // @ts-ignore
      const clusterId = features[0].properties.cluster_id;
      const source = map.getSource(sourceId) as any;
      source.getClusterExpansionZoom(clusterId, (err: any, zoom: number) => {
        if (err) return;
        map.easeTo({ center: (features[0].geometry as any).coordinates, zoom });
      });
    });

    // Change cursor over clusters
    map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });

    // Click unclustered point to open photo
    map.on('click', 'unclustered-point', (e: any) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['unclustered-point'] });
      if (!features || !features.length) return;
      const filepath = features[0].properties && features[0].properties['filepath'];
      if (filepath) {
        onPhotoClick(filepath);
      }
    });

    map.on('mouseenter', 'unclustered-point', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'unclustered-point', () => { map.getCanvas().style.cursor = ''; });

    this.clusterAdded = true;
  }
}
