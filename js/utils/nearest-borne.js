export function findNearestBorne(userLocation, bornes, knnIndex) {
    const results = knnIndex.nearest(
        L.latLng(userLocation.lat, userLocation.lng),
        1
    );

    if (!results.length) return null;

    const result = results[0];
    const index = result.layer.feature.properties.index;

    return { borne: bornes[index], index: index, distance: result.distance };
}
