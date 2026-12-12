import api from "../../api/axios";

// Employee APIs

export const getEmployees = async (params = {}) => {
  const response = await api.get("/employees", { params });
  return response.data;
};

export const getEmployeeById = async (employeeId) => {
  const response = await api.get(`/employees/${employeeId}`);
  return response.data;
};

export const createEmployee = async (employeeData) => {
  const response = await api.post("/employees", employeeData);
  return response.data;
};

export const updateEmployee = async (employeeId, employeeData) => {
  const response = await api.patch(`/employees/${employeeId}`, employeeData);
  return response.data;
};
