/* ---- Notifications ---- */

function showMapError(message) {
    const $err = $('#map-error');
    $err.text(message).addClass('visible');
    clearTimeout($err.data('timer'));
    $err.data('timer', setTimeout(function () { $err.removeClass('visible'); }, 3500));
}

/* ---- Popup / Sidebar ---- */

function initPopup() {
    $('#sidebar-close').on('click', function () {
        closePopup();
    });
}

function openPopup(borne) {
    const communeCP = [borne.commune, borne.code_postal].filter(Boolean).join(' ');

    $('#sidebar-station').text(borne.nom_station || '—');
    $('#sidebar-adresse').text(borne.adresse_station || '—');
    $('#sidebar-commune').text(communeCP || '—');
    $('#sidebar-operateur').text(borne.nom_operateur || '—');
    $('#sidebar-amenageur').text(borne.nom_amenageur || '—');
    $('#sidebar-commercial').text(borne.nom_commercial || '—');
    $('#sidebar-id').text(borne.id_station || '—');
    $('#sidebar-observations').text(borne.observations_stations || '—');
    $('#sidebar-slots').text(borne.nb_points_charge || '0');
    $('#sidebar').addClass('open');
}

function closePopup() {
    $('#sidebar').removeClass('open');
}

/* ---- Recherche ---- */

function initSearch(map, markerMap, markers, cleanGeolocMarkers, updateRoute) {
    $('#search-input').on('input', function () {
        const query = $(this).val().toLowerCase();

        filterBornes(query, markerMap, markers);

        const $results = $('#search-results');
        $results.empty();

        if (!query) {
            $results.removeClass('open');
            return;
        }

        const matches = Object.values(markerMap).filter(function (entry) {
            return matchesBorne(entry.borne, query);
        });

        if (matches.length === 1) {
            const borne = matches[0].borne;
            map.setView([
                Number.parseFloat(borne.geo_point_2d.lat),
                Number.parseFloat(borne.geo_point_2d.lon)
            ], 15);
            $results.removeClass('open');
            return;
        }

        matches.forEach(function (entry) {
            const borne = entry.borne;
            const $item = $('<div class="search-result-item"></div>').text(borne.nom_station || '—');
            $item.on('click', function () {
                map.setView([
                    Number.parseFloat(borne.geo_point_2d.lat),
                    Number.parseFloat(borne.geo_point_2d.lon)
                ], 15);
                openPopup(borne);
                if (updateRoute) updateRoute(borne);
                $('#search-input').val(borne.nom_station || '');
                $results.empty().removeClass('open');
            });
            $results.append($item);
        });

        $results.toggleClass('open', matches.length > 0);
    });

    $(document).on('click', function (e) {
        if (!$(e.target).closest('#search-bar').length) {
            $('#search-results').empty().removeClass('open');
        }
    });
}

function findBorneByQuery(query, markerMap) {
    for (const index in markerMap) {
        const borne = markerMap[index].borne;
        if (matchesBorne(borne, query)) return borne;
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

function matchesBorne(borne, query) {
    const nom = (borne.nom_station || '').toLowerCase();
    const ville = (borne.commune || '').toLowerCase();
    const operateur = (borne.nom_operateur || '').toLowerCase();
    const adresse = (borne.adresse_station || '').toLowerCase();
    const idStation = (borne.id_station || '').toLowerCase();
    return nom.includes(query) || ville.includes(query) || operateur.includes(query) || adresse.includes(query) || idStation.includes(query);
}

/* ---- Itinéraire ---- */

let routingControl = null;

function displayRoute(map, userLocation, borneLocation) {
    removeRoute(map);
    routingControl = L.Routing.control({
        waypoints: [
            L.latLng(userLocation.lat, userLocation.lng),
            L.latLng(borneLocation.lat, borneLocation.lng)
        ],
        createMarker: function () { return null; }
    }).addTo(map);
}

function removeRoute(map) {
    if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
    }
}

/* ---- Marqueurs ---- */

function createUserMarker(userLocation) {
    const userIcon = L.icon({
        iconUrl: './css/images/position.svg',
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32]
    });
    return L.marker([userLocation.lat, userLocation.lng], { icon: userIcon });
}

function createRedMarker(lat, lng) {
    const redIcon = L.icon({
        iconUrl: './css/images/marker-icon-red.svg',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    });
    return L.marker([lat, lng], { icon: redIcon });
}

function removeMarkerFromMap(marker, map) {
    if (marker) map.removeLayer(marker);
}

/* ---- Borne la plus proche (KNN) ---- */

function findNearestBorne(userLocation, bornes, knnIndex) {
    const results = knnIndex.nearest(
        L.latLng(userLocation.lat, userLocation.lng),
        1
    );
    if (!results.length) return null;
    const result = results[0];
    const index = result.layer.feature.properties.index;
    return { borne: bornes[index], index: index, distance: result.distance };
}

/* ---- Géolocalisation ---- */

function getUserLocation() {
    return new Promise(function (resolve, reject) {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation API non supportée'));
            return;
        }
        navigator.geolocation.getCurrentPosition(
            function (position) {
                resolve({ lat: position.coords.latitude, lng: position.coords.longitude });
            },
            function (error) {
                reject(new Error('Erreur géolocalisation : ' + error.message));
            }
        );
    });
}

/* ---- Carte principale ---- */

$(document).ready(function () {

    let bornes = [];
    let markerMap = {};
    let markers;

    L.Icon.Default.imagePath = './css/images/';

    $.ajax({
        url: './data/bornes-elec.json',
        dataType: 'json'
    }).done(function (data) {
        bornes = data;

        const mymap = L.map('map').setView([-21.709694100230713, 165.8259295], 9);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mymap);

        markers = L.layerGroup();
        bornes.forEach(function (borne, index) {
            const lat = Number.parseFloat(borne.geo_point_2d?.lat);
            const lng = Number.parseFloat(borne.geo_point_2d?.lon);
            if (isNaN(lat) || isNaN(lng)) return;
            const marker = L.marker([lat, lng])
                .on('click', function () {
                    openPopup(borne);
                    mymap.setView([lat, lng], 15);
                })
                .addTo(markers);
            markerMap[index] = { marker: marker, borne: borne };
        });
        markers.addTo(mymap);

        const borneGeoJSON = {
            type: 'FeatureCollection',
            features: bornes.map(function (borne, index) {
                return {
                    type: 'Feature',
                    geometry: {
                        type: 'Point',
                        coordinates: [
                            Number.parseFloat(borne.geo_point_2d.lon),
                            Number.parseFloat(borne.geo_point_2d.lat)
                        ]
                    },
                    properties: { index: index }
                };
            })
        };
        const knnIndex = leafletKnn(L.geoJSON(borneGeoJSON));

        initPopup();

        const geolocControls = initGeolocation(mymap, bornes, markerMap, knnIndex);
        initSearch(mymap, markerMap, markers, geolocControls.cleanGeolocMarkers, geolocControls.updateRoute);

    }).fail(function () {
        console.error('Erreur lors du chargement de bornes-elec.json');
    });

    function initGeolocation(map, bornes, markerMap, knnIndex) {
        let userMarker = null;
        let borneMarker = null;
        let userLocation = null;
        let geolocActive = false;

        function resetState() {
            removeRoute(map);
            removeMarkerFromMap(userMarker, map);
            removeMarkerFromMap(borneMarker, map);
            userMarker = null;
            borneMarker = null;
            userLocation = null;
            geolocActive = false;
            $('#geoloc-btn').removeClass('active');
            $('#search-input').val('');
            if (!map.hasLayer(markers)) map.addLayer(markers);
            map.setView([-21.709694100230713, 165.8259295], 9);
        }

        function updateRoute(borne) {
            if (!geolocActive || !userLocation) return;
            removeMarkerFromMap(borneMarker, map);
            borneMarker = createRedMarker(
                Number.parseFloat(borne.geo_point_2d.lat),
                Number.parseFloat(borne.geo_point_2d.lon)
            ).addTo(map);
            displayRoute(map, userLocation, {
                lat: Number.parseFloat(borne.geo_point_2d.lat),
                lng: Number.parseFloat(borne.geo_point_2d.lon)
            });
            openPopup(borne);
        }

        function cleanGeolocMarkers() {
            if (geolocActive) resetState();
        }

        $('#geoloc-btn').on('click', async function () {
            if (geolocActive) {
                resetState();
                return;
            }

            if ($(this).prop('disabled')) return;
            $(this).prop('disabled', true);

            try {
                userLocation = await getUserLocation();
                const nearest = findNearestBorne(userLocation, bornes, knnIndex);

                if (!nearest) {
                    showMapError('Aucune borne trouvée');
                    return;
                }

                geolocActive = true;
                $('#geoloc-btn').addClass('active');
                map.removeLayer(markers);

                removeMarkerFromMap(userMarker, map);
                removeMarkerFromMap(borneMarker, map);

                userMarker = createUserMarker(userLocation).addTo(map);
                borneMarker = createRedMarker(
                    Number.parseFloat(nearest.borne.geo_point_2d.lat),
                    Number.parseFloat(nearest.borne.geo_point_2d.lon)
                ).addTo(map);

                $('#search-input').val(nearest.borne.nom_station || '');
                openPopup(nearest.borne);
                displayRoute(map, userLocation, {
                    lat: Number.parseFloat(nearest.borne.geo_point_2d.lat),
                    lng: Number.parseFloat(nearest.borne.geo_point_2d.lon)
                });

                map.setView([
                    Number.parseFloat(nearest.borne.geo_point_2d.lat),
                    Number.parseFloat(nearest.borne.geo_point_2d.lon)
                ], 13);

            } catch (error) {
                showMapError('Erreur : ' + error.message);
            } finally {
                $('#geoloc-btn').prop('disabled', false);
            }
        });

        return { cleanGeolocMarkers, updateRoute };
    }
});
