import axios from 'axios';
export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080', timeout:10000, headers:{'Content-Type':'application/json'} });
export function errorMessage(error:unknown){ if(axios.isAxiosError(error)){ if(!error.response) return 'The bookstore API could not be reached. Check that the backend is running.'; const data=error.response.data; return typeof data==='string'?data:(data?.detail||data?.message||`The server returned ${error.response.status}.`); } return error instanceof Error?error.message:'Something went wrong.'; }
