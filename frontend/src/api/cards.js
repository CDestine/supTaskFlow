import { apiClient } from "./client";

export const createCard = (title, listDocumentId, order) =>
  apiClient.post("/api/cards", {
    data: { title, list: listDocumentId, order },
  });

export const updateCard = (documentId, data) =>
  apiClient.put(`/api/cards/${documentId}`, { data });

export const deleteCard = (documentId) =>
  apiClient.delete(`/api/cards/${documentId}`);

export const getUsers = () => apiClient.get("/api/users");
