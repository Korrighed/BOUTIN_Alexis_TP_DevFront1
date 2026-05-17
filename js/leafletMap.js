import { initSearch } from './search.js';
import { initPopup, openPopup } from './popup.js';
import { getUserLocationFromMap, initLocateControl } from './utils/locate.js';
import { findNearestBorne } from './utils/nearest-borne.js';
import { displayRoute } from './services/routing.js';
import { createUserMarker, createRedMarker, removeMarkerFromMap } from './utils/markers.js';

$(document).ready(function () {

    let bornes = [];
    let markerMap = {};
    let markers;

    // ---- Etape 1 : Chargement des données complètes
    $.ajax({
        url: './data/bornes-elec.json',
        dataType: 'json'
    }).done(function (data) {
        bornes = data;

        // ---- Etape 2 : Initialiser la carte
        const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        const mymap = L.map('map').setView([-21.709694100230713, 165.8259295], 9);

        L.tileLayer(tileUrl, {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mymap);

        // ---- Etape 3 : Ajouter les marqueurs
        markers = L.layerGroup();
        bornes.forEach(function (borne, index) {
            const lat = Number.parseFloat(borne.geo_point_2d.lat);
            const lng = Number.parseFloat(borne.geo_point_2d.lon);
            const marker = L.marker([lat, lng])
                .on('click', function () { openPopup(borne); })
                .addTo(markers);
            markerMap[index] = { marker: marker, borne: borne };
        });
        markers.addTo(mymap);

        // ---- Etape 4 : Initialiser popup et recherche
        initPopup();
        const geolocControls = initGeolocation(mymap, bornes, markerMap);
        initSearch(markerMap, markers, geolocControls.cleanGeolocMarkers, geolocControls.updateRoute);
        initLocateControl(mymap);

    }).fail(function () {
        console.error('Erreur lors du chargement de bornes-elec.json');
    });

    function initGeolocation(map, bornes, markerMap) {
        let userMarker = null;
        let borneMarker = null;
        let userLocation = null;
        let geolocActive = false;
        let geolocPermissionAsked = false;

        function resetState() {
            removeMarkerFromMap(userMarker, map);
            removeMarkerFromMap(borneMarker, map);
            userMarker = null;
            borneMarker = null;
            userLocation = null;
            geolocActive = false;
            $('#geoloc-btn').removeClass('active');
            $('#search-input').val('');
            if (!map.hasLayer(markers)) {
                map.addLayer(markers);
            }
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
            if (geolocActive) {
                resetState();
            }
        }

        $('#geoloc-btn').on('click', async function () {
            if (geolocActive) {
                resetState();
                return;
            }

            if (!geolocPermissionAsked) {
                const confirmed = confirm('Souhaitez-vous être géolocalisé ?');
                geolocPermissionAsked = true;
                if (!confirmed) return;
            }

            try {
                userLocation = await getUserLocationFromMap();
                const nearest = findNearestBorne(userLocation, bornes);

                if (!nearest) {
                    alert('Aucune borne trouvée');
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
                alert('Erreur: ' + error.message);
                console.error(error);
            }
        });

        return { cleanGeolocMarkers, updateRoute };
    }

});