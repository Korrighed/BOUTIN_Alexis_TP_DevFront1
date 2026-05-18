export function initLocateControl(map) {
    if (typeof L.control.locate === 'undefined') {
        console.error('Leaflet Control Locate non chargé');
        return null;
    }

    const locateControl = L.control.locate({
        position: 'topleft',
        strings: {
            title: 'Afficher ma position'
        }
    }).addTo(map);

    return locateControl;
}

export function getUserLocationFromMap(map) {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation API non supportée'));
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                resolve({ lat: latitude, lng: longitude });
            },
            (error) => {
                reject(new Error(`Erreur géolocalisation: ${error.message}`));
            }
        );
    });
}