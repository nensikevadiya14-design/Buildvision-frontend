// ─── API Service ─────────────────────────────────────────
// All backend communication goes through this file.
// Backend URL can be overridden via VITE_API_URL env variable.

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(method, path, body) {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    const headers = { 
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };

    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Request failed');
    return data;
  } catch (err) {
    console.error(`[API] ${method} ${path}`, err.message);
    throw err;
  }
}

// ─── Named Exports (used by useStore.js and other consumers) ─────────────────

/** Load the most recently saved project from MongoDB */
export async function loadLatestProject(userId = 'guest') {
  return request('GET', `/editor-projects/latest?userId=${userId}`);
}

/** Create a brand new project in MongoDB */
export async function createProject(data) {
  return request('POST', '/editor-projects', { userId: 'guest', ...data });
}

/** Full save (all rooms, objects, walls, settings) */
export async function saveProject(projectId, data) {
  return request('PUT', `/editor-projects/${projectId}`, data);
}

/** Partial save — only objects (furniture) changed */
export async function saveObjects(projectId, objects) {
  return request('PATCH', `/editor-projects/${projectId}/objects`, { objects });
}

/** Partial save — only rooms changed */
export async function saveRooms(projectId, rooms) {
  return request('PATCH', `/editor-projects/${projectId}/rooms`, { rooms });
}

/** Save settings only */
export async function saveSettings(projectId, settings) {
  return request('PATCH', `/editor-projects/${projectId}/settings`, { settings });
}

/** List all projects */
export async function listProjects(userId = 'guest') {
  return request('GET', `/projects?userId=${userId}`);
}

/** Delete a project */
export async function deleteProject(projectId) {
  return request('DELETE', `/projects/${projectId}`);
}

/** Health check */
export async function healthCheck() {
  return request('GET', '/health');
}

// ─── Unified API Object ──────────────────────────────────────

// Direct backend URL - works regardless of how frontend is served

const req = async (url, options = {}) => {
  try {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    const fetchOptions = {
      headers: { 
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      ...options,
    };

    // If body is an object, stringify it
    if (fetchOptions.body && typeof fetchOptions.body === 'object') {
      fetchOptions.body = JSON.stringify(fetchOptions.body);
    }

    const res = await fetch(`${BASE}${url}`, fetchOptions);

    console.log(`[API] ${options.method || 'GET'} ${url} → ${res.status}`);

    if (!res.ok) {
      const text = await res.text();
      console.error(`[API ERROR]`, text);
      return { success: false, message: `Server error ${res.status}: ${text}` };
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error(`[API FAILED] ${url}:`, err.message);
    return { success: false, message: 'Cannot connect to backend. Is it running on port 5000?' };
  }
};

const api = {
  customGet:           (url)      => req(url),
  customPut:           (url, d)   => req(url, { method: 'PUT', body: JSON.stringify(d) }),
  customDel:           (url)      => req(url, { method: 'DELETE' }),
  ping:                ()         => req('/ping'),
  getOverview:         ()         => req('/overview'),
  getUsers:            ()         => req('/users'),
  createUser:          (d)        => req('/users', { method: 'POST', body: d }),
  toggleUserStatus:    (id)       => req(`/users/${id}/toggle-status`, { method: 'PATCH' }),
  deleteUser:          (id)       => req(`/users/${id}`, { method: 'DELETE' }),
  getProjects:         ()         => req('/projects'),
  createProject:       (d)        => req('/projects', { method: 'POST', body: d }),
  updateProjectStatus: (id, s, c) => req(`/projects/${id}/status`, { method: 'PATCH', body: { status: s, adminComment: c } }),
  deleteProject:       (id)       => req(`/projects/${id}`, { method: 'DELETE' }),
  getFurniture:        ()         => req('/furniture'),
  addFurniture:        (d)        => req('/furniture', { method: 'POST', body: d }),
  editFurniture:       (id, d)    => req(`/furniture/${id}`, { method: 'PUT', body: d }),
  deleteFurniture:     (id)       => req(`/furniture/${id}`, { method: 'DELETE' }),
  getMaterials:        ()         => req('/materials'),
  addMaterial:         (d)        => req('/materials', { method: 'POST', body: d }),
  editMaterial:        (id, d)    => req(`/materials/${id}`, { method: 'PUT', body: d }),
  deleteMaterial:      (id)       => req(`/materials/${id}`, { method: 'DELETE' }),
  getFloorplans:       ()         => req('/floorplans'),
  createFloorplan:     (d)        => req('/floorplans', { method: 'POST', body: d }),
  deleteFloorplan:     (id)       => req(`/floorplans/${id}`, { method: 'DELETE' }),
  getBuilderProfile:   ()         => req('/profile-builder'),
  updateBuilderProfile:(d)        => req('/profile-builder', { method: 'PUT', body: d }),
  
  // Builder specific endpoints
  getBuilderProjects:  ()         => req('/projects-builder'),
  createBuilderProject:(d)        => req('/projects-builder', { method: 'POST', body: JSON.stringify(d) }),
  updateBuilderProject:(id, d)    => req(`/projects-builder/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteBuilderProject:(id)       => req(`/projects-builder/${id}`, { method: 'DELETE' }),

  getBuilderBudgets:   ()         => req('/budgets'),
  getBuilderDesigns:   ()         => req('/userdesigns'),
  updateBuilderDesign: (id, d)    => req(`/userdesigns/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteBuilderDesign: (id)       => req(`/userdesigns/${id}`, { method: 'DELETE' }),

  getBuilderFloorplans:()         => req('/floorplans'),
  createBuilderFloorplan:(d)      => req('/floorplans', { method: 'POST', body: JSON.stringify(d) }),
  deleteBuilderFloorplan:(id)     => req(`/floorplans/${id}`, { method: 'DELETE' }),
  
  getBudgets:          ()         => req('/budgets'),
  createBudget:        (d)        => req('/budgets', { method: 'POST', body: JSON.stringify(d) }),
  updateBudget:        (id, d)    => req(`/budgets/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  deleteBudget:        (id)       => req(`/budgets/${id}`, { method: 'DELETE' }),

  seedDB:              ()         => req('/seed-all'),
  
  register:            (d)        => req('/auth/register', { method: 'POST', body: d }),
  login:               (d)        => req('/auth/login', { method: 'POST', body: d }),

  // Profile Management
  getProfile:          ()         => req('/profile'),
  updateProfile:       (d)        => req('/profile', { method: 'PUT', body: d }),
  updateProject:       (id, d)    => req(`/projects/${id}`, { method: 'PUT', body: d }),

  // Main Home Endpoints
  getMainHomeOffers:    ()         => req('/mainhome/offers'),
  getMainHomeProjects:  (params)   => {
    const query = new URLSearchParams(params).toString();
    return req(`/mainhome/projects?${query}`);
  },
  getMainHomeProjectById: (id)     => req(`/mainhome/projects/${id}`),
  createMainHomeProject: (d)       => req('/mainhome/projects', { method: 'POST', body: d }),
  updateMainHomeProject: (id, d)   => req(`/mainhome/projects/${id}`, { method: 'PUT', body: d }),
  deleteMainHomeProject: (id)      => req(`/mainhome/projects/${id}`, { method: 'DELETE' }),
  getMainHomeTemplates: (params)   => {
    const query = new URLSearchParams(params).toString();
    return req(`/mainhome/templates?${query}`);
  },
  getMainHomeCommunity: (params)   => {
    const query = new URLSearchParams(params).toString();
    return req(`/mainhome/community?${query}`);
  },
  getMainHomePricing:   ()         => req('/mainhome/pricing'),
  likeCommunityPost:    (id)       => req(`/mainhome/community/${id}/like`, { method: 'POST' }),
  commentOnCommunityPost: (id, d)  => req(`/mainhome/community/${id}/comment`, { method: 'POST', body: JSON.stringify(d) }),
  submitFeedback:       (d)        => req('/mainhome/feedback', { method: 'POST', body: JSON.stringify(d) }),
  saveAIAction:         (d)        => req('/mainhome/ai-action', { method: 'POST', body: JSON.stringify(d) }),
  subscribeToPlan:      (planId)   => req('/mainhome/subscribe', { method: 'POST', body: JSON.stringify({ planId }) }),
  useTemplate:          (id)       => req(`/mainhome/templates/${id}/use`, { method: 'POST' }),
  getFeedback:         ()         => req('/admin/feedback'),
  deleteFeedback:      (id)       => req(`/admin/feedback/${id}`, { method: 'DELETE' }),
  getMainHomeSteps:     ()         => req('/mainhome/steps'),

  // Chat Endpoints
  getChatHistory:       ()         => req('/chat'),
  sendMessage:          (message, sender) => req('/chat', { method: 'POST', body: { message, sender } }),
  clearChatHistory:     ()         => req('/chat', { method: 'DELETE' }),
};

export default api;
