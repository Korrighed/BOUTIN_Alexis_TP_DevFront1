import { calculateDistance } from './distance.js';

export function findNearestBorne(userLocation, bornes) {
    let nearest = null;
    let minDistance = Infinity;

    bornes.forEach((borne, index) => {
        const lat = Number.parseFloat(borne.geo_point_2d.lat);
        const lng = Number.parseFloat(borne.geo_point_2d.lon);
        const distance = calculateDistance(userLocation.lat, userLocation.lng, lat, lng);

        if (distance < minDistance) {
            minDistance = distance;
            nearest = { borne, index, distance };
        }
    });

    return nearest;
}