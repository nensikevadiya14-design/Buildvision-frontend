import axios from "axios";

const API_BASE = "/api/ai"; // proxied to http://localhost:5000 via vite.config.js

/**
 * Multi-turn chat with the AI
 * @param {string} message
 * @param {Array}  history  — array of { role, content } objects
 * @returns {Promise<string>} reply text
 */
export async function sendChatMessage(message, history = []) {
  const { data } = await axios.post(`${API_BASE}/chat`, { message, history });
  return data.reply;
}

/**
 * Generate a floor plan recommendation
 * @param {Object} params
 * @param {number} params.bedrooms
 * @param {number} params.bathrooms
 * @param {string} params.kitchenType
 * @param {number} params.area
 * @param {string[]} params.extraSpaces
 * @param {File|null} params.imageFile
 * @returns {Promise<string>} plan text (markdown)
 */
export async function generatePlan({ bedrooms, bathrooms, kitchenType, area, extraSpaces, imageFile }) {
  const formData = new FormData();
  formData.append("bedrooms", bedrooms);
  formData.append("bathrooms", bathrooms);
  formData.append("kitchenType", kitchenType);
  formData.append("area", area);
  formData.append("extraSpaces", extraSpaces.join(", "));
  if (imageFile) formData.append("image", imageFile);

  const { data } = await axios.post(`${API_BASE}/generate-plan`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.plan;
}
