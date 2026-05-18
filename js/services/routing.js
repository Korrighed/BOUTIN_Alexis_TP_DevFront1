let routingControl = null;

export function displayRoute(map, userLocation, borneLocation) {
    if (typeof L.Routing === 'undefined') {
        alert('Leaflet Routing Machine non chargé — vérifier la console');
        return;
    }

    removeRoute(map);

    routingControl = L.Routing.control({
        waypoints: [
            L.latLng(userLocation.lat, userLocation.lng),
            L.latLng(borneLocation.lat, borneLocation.lng)
        ]
    }).addTo(map);
}

export function removeRoute(map) {
    if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
    }
}
