import { apiClient } from "./client";

const PASTEL_COLORS = [
  "#b3d9ff", // bleu pastel
  "#b3f0d9", // vert pastel
  "#ffd9b3", // orange pastel
  "#e8b3ff", // violet pastel
  "#ffb3c6", // rose pastel
  "#b3fff0", // cyan pastel
  "#fffdb3", // jaune pastel
  "#c6b3ff", // lavande pastel
];

const getRandomColor = () =>
  PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];

export const createList = (title, boardDocumentId, order) =>
  apiClient.post("/api/lists", {
    data: { title, board: boardDocumentId, order, color: getRandomColor() },
  });

export const updateList = (documentId, data) =>
  apiClient.put(`/api/lists/${documentId}`, { data });

export const deleteList = (documentId) =>
  apiClient.delete(`/api/lists/${documentId}`);
