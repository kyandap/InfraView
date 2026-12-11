import api from './api';

export const testBackend = async () => {
    try {
        const response = await api.get('/categories');

        console.log('Backend connected!');
        console.log('Categories:', response.data);

        return response.data;
    } catch (error) {
        console.error(
            'Backend connection failed:',
            error.response?.data || error.message
        );
    }
};