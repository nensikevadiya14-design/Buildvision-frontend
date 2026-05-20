import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api") + "/ai";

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

/**
 * Generate 3D Model Info/Spec
 * @param {Object} params 
 * @param {File|null} imageFile
 * @returns {Promise<string>} result text
 */
export async function generate3DInfo(params, imageFile = null) {
  const formData = new FormData();
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined) {
      if (typeof params[key] === 'object') {
        formData.append(key, JSON.stringify(params[key]));
      } else {
        formData.append(key, params[key]);
      }
    }
  });
  if (imageFile) formData.append("image", imageFile);

  const { data } = await axios.post(`${API_BASE}/generate-3d`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.result;
}

/**
 * Suggest Textures/Materials
 * @param {Object} params 
 * @param {File|null} imageFile
 * @returns {Promise<string>} result text
 */
export async function suggestTextures(params, imageFile = null) {
  const formData = new FormData();
  Object.keys(params).forEach(key => {
    formData.append(key, params[key]);
  });
  if (imageFile) formData.append("image", imageFile);

  const { data } = await axios.post(`${API_BASE}/generate-texture`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.result;
}

/**
 * Suggest Furniture
 * @param {Object} params 
 * @param {File|null} imageFile
 * @returns {Promise<string>} result text
 */
export async function suggestFurniture(params, imageFile = null) {
  const formData = new FormData();
  Object.keys(params).forEach(key => {
    formData.append(key, params[key]);
  });
  if (imageFile) formData.append("image", imageFile);

  const { data } = await axios.post(`${API_BASE}/generate-furniture`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.result;
}

/**
 * Save AI Action to DB
 * @param {Object} payload 
 * @returns {Promise<Object>}
 */
export async function saveAIAction(payload) {
  const { data } = await axios.post(`${API_BASE}/save-action`, payload);
  return data;
}
