import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000",
});

// LEADS API
export const getLeads = () => API.get("/leads");
export const createLead = (data: { name: string; service: string; budget: number; status: string }) =>
  API.post("/leads", data);
export const updateLead = (id: string, status: string) =>
  API.put(`/leads/${id}`, { status });
export const deleteLead = (id: string) => API.delete(`/leads/${id}`);

// INQUIRIES API (NEW)
export const getInquiries = () => API.get("/inquiries");
export const createInquiry = (data: {
  name: string;
  service: string;
  budget: number;
  email: string;
  message: string;
  status: string;
}) => API.post("/inquiries", data);
export const updateInquiry = (id: string, data: any) =>
  API.put(`/inquiries/${id}`, data);
export const deleteInquiry = (id: string) => API.delete(`/inquiries/${id}`);

// AUTOMATION RULES API (NEW)
export const getAutomationRules = () => API.get("/automation-rules");
export const createAutomationRule = (data: any) =>
  API.post("/automation-rules", data);
export const updateAutomationRule = (id: string, data: any) =>
  API.put(`/automation-rules/${id}`, data);
export const deleteAutomationRule = (id: string) =>
  API.delete(`/automation-rules/${id}`);

// DASHBOARD STATS (NEW)
export const getStats = () => API.get("/stats");

export default API;
