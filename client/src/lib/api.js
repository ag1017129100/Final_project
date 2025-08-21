import { apiRequest } from "./queryClient";

// Factory API
export const factoryApi = {
  getAll: async () => {
    const response = await fetch("/api/factories");
    if (!response.ok) throw new Error("Failed to fetch factories");
    return response.json();
  },

  create: async (data, image) => {
    const formData = new FormData();
    formData.append("name", data.name);
    if (image) formData.append("image", image);

    const response = await fetch("/api/factories", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) throw new Error("Failed to create factory");
    return response.json();
  },

  update: async (id, data, image) => {
    const formData = new FormData();
    formData.append("name", data.name);
    if (data.image_url) formData.append("image_url", data.image_url);
    if (image) formData.append("image", image);

    const response = await fetch(`/api/factories/${id}`, {
      method: "PUT",
      body: formData,
    });
    if (!response.ok) throw new Error("Failed to update factory");
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`/api/factories/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete factory");
  },
};

// Shop API
export const shopApi = {
  getByFactory: async (factoryId) => {
    const response = await fetch(`/api/factories/${factoryId}/shops`);
    if (!response.ok) throw new Error("Failed to fetch shops");
    return response.json();
  },

  create: async (data) => {
    const response = await apiRequest("POST", "/api/shops", data);
    return response.json();
  },

  update: async (id, data) => {
    const response = await apiRequest("PUT", `/api/shops/${id}`, data);
    return response.json();
  },

  delete: async (id) => {
    await apiRequest("DELETE", `/api/shops/${id}`);
  },
};

// Machine API
export const machineApi = {
  getByShop: async (shopId) => {
    const response = await fetch(`/api/shops/${shopId}/machines`);
    if (!response.ok) throw new Error("Failed to fetch machines");
    return response.json();
  },

  create: async (factoryId, data, image) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("shop_id", data.shop_id?.toString() || "");
    if (data.ip_address) formData.append("ip_address", data.ip_address);
    if (data.rack) formData.append("rack", data.rack);
    if (data.slot) formData.append("slot", data.slot);
    if (data.parameters) formData.append("parameters", JSON.stringify(data.parameters));
    if (image) formData.append("image", image);

    const response = await fetch(`/api/factories/${factoryId}/machines`, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) throw new Error("Failed to create machine");
    return response.json();
  },

  update: async (id, data, image) => {
    const formData = new FormData();
    if (data.name) formData.append("name", data.name);
    if (data.ip_address) formData.append("ip_address", data.ip_address);
    if (data.rack) formData.append("rack", data.rack);
    if (data.slot) formData.append("slot", data.slot);
    if (data.parameters) formData.append("parameters", JSON.stringify(data.parameters));
    if (image) formData.append("image", image);

    const response = await fetch(`/api/machines/${id}`, {
      method: "PUT",
      body: formData,
    });
    if (!response.ok) throw new Error("Failed to update machine");
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`/api/machines/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Failed to delete machine");
  },
};