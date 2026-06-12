// src/services/serviceApi.ts

import API from "../api/client";

export const getServices = async () => {
  return await API.get("/services");
};

export const getService = async (id: number | string) => {
  return await API.get(`/services/${id}`);
};
