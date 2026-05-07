import { apiClient } from "./client";

export const getBoards = () => apiClient.get("/api/boards");

export const getBoard = (documentId) =>
  apiClient.get(`/api/boards/${documentId}`);

export const getBoardLists = (boardId) =>
  apiClient.get(`/api/lists?boardId=${boardId}`);

export const createBoard = (title) =>
  apiClient.post("/api/boards", { data: { title } });

export const updateBoard = (documentId, data) =>
  apiClient.put(`/api/boards/${documentId}`, { data });

export const deleteBoard = (documentId) =>
  apiClient.delete(`/api/boards/${documentId}`);
