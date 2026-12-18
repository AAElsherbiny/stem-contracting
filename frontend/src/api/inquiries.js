import { request } from "./httpClient";

export const submitInquiry = (inquiry) => request("/inquiries", {
  method: "POST",
  body: JSON.stringify(inquiry),
});
