export function initSearch(markerMap, markers, cleanGeolocMarkers = null, updateRoute = null) {
    $('#search-input').on('input', function () {
        const query = $(this).val().toLowerCase();

        if (query) {
            const foundBorne = findBorneByQuery(query, markerMap);
            if (foundBorne && updateRoute) {
                updateRoute(foundBorne);
                return;
            }
            if (cleanGeolocMarkers) {
                cleanGeolocMarkers();
            }
        }

        filterBornes(query, markerMap, markers);
    });
}

function findBorneByQuery(query, markerMap) {
    for (const index in markerMap) {
        const borne = markerMap[index].borne;
        if (matchesBorne(borne, query)) {
            return borne;
        }
    }
    return null;
}

function filterBornes(query, markerMap, markers) {
    if (query === '') {
        Object.keys(markerMap).forEach(function (index) {
            markers.addLayer(markerMap[index].marker);
        });
        return;
    }

    Object.keys(markerMap).forEach(function (index) {
        const borne = markerMap[index].borne;
        if (matchesBorne(borne, query)) {
            markers.addLayer(markerMap[index].marker);
        } else {
            markers.removeLayer(markerMap[index].marker);
        }
    });
}

export function matchesBorne(borne, query) {
    const nom = (borne.nom_station || '').toLowerCase();
    const ville = (borne.commune || '').toLowerCase();
    const operateur = (borne.nom_operateur || '').toLowerCase();
    const adresse = (borne.adresse_station || '').toLowerCase();
    const idStation = (borne.id_station || '').toLowerCase();

    return nom.includes(query) || ville.includes(query) || operateur.includes(query) || adresse.includes(query) || idStation.includes(query);
}