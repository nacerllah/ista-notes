import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 5000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message;
    if (error.response) {
      message = `Erreur ${error.response.status} renvoyée par le serveur`;
    } else {
      message = "Impossible de contacter le serveur : lance json-server (npm run server)";
    }
    return Promise.reject(new Error(message));
  }
);

export default api;