export function createUserMarker(userLocation) {
    const userIcon = L.icon({
        iconUrl: './css/images/position.svg',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
    });

    return L.marker([userLocation.lat, userLocation.lng], { icon: userIcon });
}

export function createRedMarker(lat, lng) {
    const redIcon = L.icon({
        iconUrl: './css/images/marker-icon-red.svg',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    });

    return L.marker([lat, lng], { icon: redIcon });
}

export function removeMarkerFromMap(marker, map) {
    if (marker) {
        map.removeLayer(marker);
    }
}