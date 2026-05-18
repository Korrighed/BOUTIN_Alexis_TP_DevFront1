export function initPopup() {
    $('#sidebar-close').on('click', function () {
        closePopup();
    });
}

export function openPopup(borne) {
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