import axios from 'axios';

export async function fetchLitsDisponibles({ admissionId = null, salleId = null, search = '' } = {}) {
    const params = {};

    if (admissionId) {
        params.admission_id = admissionId;
    }

    if (salleId) {
        params.salle_id = salleId;
    }

    if (search) {
        params.search = search;
    }

    const response = await axios.get('/api/lits/disponibles', { params });
    const rows = response?.data?.data;

    return Array.isArray(rows) ? rows : [];
}
