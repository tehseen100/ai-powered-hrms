import api from "../../api/axios";

export const getDesignations = async (params = {}) => {
  const response = await api.get("/designations", { params });
  return response.data;
};

export const getDesignationById = async (designationId) => {
  const response = await api.get(`/designations/${designationId}`);
  return response.data;
};

export const createDesignation = async (designationData) => {
  const response = await api.post("/designations", designationData);
  return response.data;
};

export const updateDesignation = async (designationId, designationData) => {
  const response = await api.patch(
    `/designations/${designationId}`,
    designationData,
  );
  return response.data;
};
