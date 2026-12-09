import { request } from "./httpClient";

export const listServices = () => request("/services");

export const submitInquiry = (inquiry) => request("/inquiries", {
  method: "POST",
  body: JSON.stringify(inquiry),
});
