import { ContentType } from "@/utils/payload";

export interface ContentField {
  key: string;
  label: string;
  type?: "text" | "url" | "email" | "tel" | "password" | "datetime-local" | "textarea" | "toggle";
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export const SAMPLE_LINK = "https://arcie.art/";

export const CONTENT: Record<
  ContentType,
  { label: string; fields: ContentField[] }
> = {
  link: {
    label: "Link",
    fields: [{ key: "url", label: "Web address", type: "url", placeholder: SAMPLE_LINK }],
  },
  text: {
    label: "Text",
    fields: [{ key: "text", label: "Text to show", type: "textarea" }],
  },
  wifi: {
    label: "Wi-Fi",
    fields: [
      { key: "ssid", label: "Network name" },
      { key: "password", label: "Password" },
      {
        key: "security",
        label: "Security",
        options: [
          { value: "WPA", label: "WPA/WPA2" },
          { value: "WEP", label: "WEP" },
          { value: "nopass", label: "None" },
        ],
      },
      { key: "hidden", label: "Hidden network", type: "toggle" },
    ],
  },
  contact: {
    label: "Contact",
    fields: [
      { key: "first", label: "First name" },
      { key: "last", label: "Last name" },
      { key: "phone", label: "Phone", type: "tel" },
      { key: "email", label: "Email", type: "email" },
      { key: "company", label: "Company" },
      { key: "role", label: "Job title" },
      { key: "website", label: "Website", type: "url" },
    ],
  },
  email: {
    label: "Email",
    fields: [
      { key: "to", label: "Send to", type: "email" },
      { key: "subject", label: "Subject" },
      { key: "body", label: "Message", type: "textarea" },
    ],
  },
  phone: {
    label: "Call",
    fields: [{ key: "phone", label: "Phone number", type: "tel" }],
  },
  sms: {
    label: "SMS",
    fields: [
      { key: "phone", label: "Phone number", type: "tel" },
      { key: "message", label: "Message", type: "textarea" },
    ],
  },
  whatsapp: {
    label: "WhatsApp",
    fields: [
      { key: "phone", label: "Number with country code", type: "tel", placeholder: "+44 7700 900123" },
      { key: "message", label: "Message", type: "textarea" },
    ],
  },
  location: {
    label: "Place",
    fields: [{ key: "place", label: "Address or coordinates" }],
  },
  event: {
    label: "Event",
    fields: [
      { key: "title", label: "Event name" },
      { key: "start", label: "Starts", type: "datetime-local" },
      { key: "end", label: "Ends", type: "datetime-local" },
      { key: "where", label: "Where" },
    ],
  },
};
