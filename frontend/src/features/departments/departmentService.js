import api from "../../api/axios";

export const getDepartments = async (params = {}) => {
  const response = await api.get("/departments", { params });
  return response.data;
};

export const getDepartmentById = async (departmentId) => {
  const response = await api.get(`/departments/${departmentId}`);
  return response.data;
};

export const createDepartment = async (departmentData) => {
  const response = await api.post("/departments", departmentData);
  return response.data;
};

export const updateDepartment = async (departmentId, departmentData) => {
  const response = await api.patch(
    `/departments/${departmentId}`,
    departmentData,
  );
  return response.data;
};
