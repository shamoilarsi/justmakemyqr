export type ContentType =
  | "link"
  | "text"
  | "wifi"
  | "contact"
  | "email"
  | "phone"
  | "sms"
  | "whatsapp"
  | "location"
  | "event";

export type ContentFields = Record<string, string>;

const digits = (value: string) => value.replace(/[^\d+]/g, "");

/** Escapes the characters that separate fields in Wi-Fi codes. */
const escapeWifi = (value: string) => value.replace(/([\\;,:"])/g, "\\$1");

/** Escapes the characters that separate fields in vCard and iCalendar text. */
const escapeCard = (value: string) =>
  value.replace(/([\\;,])/g, "\\$1").replace(/\r?\n/g, "\\n");

const lines = (...rows: (string | false)[]) => rows.filter(Boolean).join("\r\n");

function query(params: ContentFields): string {
  const text = Object.entries(params)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");
  return text && `?${text}`;
}

/** "2026-05-01T18:30" (a datetime-local value) to "20260501T183000". */
const calendarTime = (value: string) => `${value.replace(/[-:]/g, "")}00`;

const hasScheme = (value: string) => /^[a-z][a-z\d+.-]*:/i.test(value);

/** Builds the text to encode, or "" while a required field is still empty. */
export function buildPayload(type: ContentType, f: ContentFields): string {
  const get = (key: string) => (f[key] ?? "").trim();
  switch (type) {
    case "link": {
      const url = get("url");
      // "example.com:8080" looks like a scheme but has digits after the colon.
      return !url || (hasScheme(url) && !/^[^/:]+:\d/.test(url))
        ? url
        : `https://${url}`;
    }
    case "text":
      return f.text ?? "";
    case "wifi": {
      if (!f.ssid) return "";
      const security = f.security || "WPA";
      const password =
        security === "nopass" ? "" : `P:${escapeWifi(f.password ?? "")};`;
      const hidden = f.hidden === "true" ? "H:true;" : "";
      return `WIFI:T:${security};S:${escapeWifi(f.ssid)};${password}${hidden};`;
    }
    case "contact": {
      const [first, last] = [get("first"), get("last")];
      if (!first && !last) return "";
      return lines(
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeCard(last)};${escapeCard(first)};;;`,
        `FN:${escapeCard([first, last].filter(Boolean).join(" "))}`,
        get("company") && `ORG:${escapeCard(get("company"))}`,
        get("role") && `TITLE:${escapeCard(get("role"))}`,
        get("phone") && `TEL;TYPE=CELL:${digits(get("phone"))}`,
        get("email") && `EMAIL:${escapeCard(get("email"))}`,
        get("website") && `URL:${get("website")}`,
        "END:VCARD"
      );
    }
    case "email":
      return (
        get("to") &&
        `mailto:${get("to")}${query({ subject: get("subject"), body: get("body") })}`
      );
    case "phone":
      return digits(get("phone")) && `tel:${digits(get("phone"))}`;
    case "sms":
      return (
        digits(get("phone")) && `SMSTO:${digits(get("phone"))}:${get("message")}`
      );
    case "whatsapp": {
      const number = digits(get("phone")).replace(/\+/g, "");
      return number && `https://wa.me/${number}${query({ text: get("message") })}`;
    }
    case "location": {
      const place = get("place");
      return (
        place &&
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
      );
    }
    case "event":
      if (!get("title") || !get("start")) return "";
      return lines(
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `SUMMARY:${escapeCard(get("title"))}`,
        `DTSTART:${calendarTime(get("start"))}`,
        get("end") && `DTEND:${calendarTime(get("end"))}`,
        get("where") && `LOCATION:${escapeCard(get("where"))}`,
        "END:VEVENT",
        "END:VCALENDAR"
      );
  }
}
