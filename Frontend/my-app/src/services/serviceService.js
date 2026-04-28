import API from "../api/client";

export const getServices = () => API.get("/services");

export const getService = (id) => API.get(`/services/${id}`);