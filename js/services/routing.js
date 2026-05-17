export function displayRoute(map, userLocation, borneLocation) {
    if (typeof L.Routing === 'undefined') {
        console.error('Leaflet Routing Machine non chargé');
        return;
    }

    L.Routing.control({
        waypoints: [
            L.latLng(userLocation.lat, userLocation.lng),
            L.latLng(borneLocation.lat, borneLocation.lng)
        ],
        routeWhileDragging: true,
        createMarker: function () { return null; },
        lineOptions: {
            styles: [{ color: 'blue', opacity: 0.7, weight: 4 }]
        }
    }).addTo(map);
}
