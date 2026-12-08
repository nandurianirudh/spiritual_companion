/** Preset ritual locations. The backend only needs lat/lng/tz; `city` is a display label. */
export interface Place {
  id: string;
  city: string;
  lat: number;
  lng: number;
  tz: string;
}

export const PLACES: readonly Place[] = [
  { id: "hyderabad", city: "Hyderabad", lat: 17.385, lng: 78.486, tz: "Asia/Kolkata" },
  { id: "vijayawada", city: "Vijayawada", lat: 16.5062, lng: 80.648, tz: "Asia/Kolkata" },
  { id: "tempalle", city: "Tempalle (Gannavaram)", lat: 16.59, lng: 80.831, tz: "Asia/Kolkata" },
  { id: "peddamuttevi", city: "Peddamuttevi (Movva)", lat: 16.226, lng: 80.917, tz: "Asia/Kolkata" },
  { id: "visakhapatnam", city: "Visakhapatnam", lat: 17.6868, lng: 83.2185, tz: "Asia/Kolkata" },
  { id: "tirupati", city: "Tirupati", lat: 13.6288, lng: 79.4192, tz: "Asia/Kolkata" },
  { id: "warangal", city: "Warangal", lat: 17.9689, lng: 79.5941, tz: "Asia/Kolkata" },
  { id: "bengaluru", city: "Bengaluru", lat: 12.9716, lng: 77.5946, tz: "Asia/Kolkata" },
  { id: "chennai", city: "Chennai", lat: 13.0827, lng: 80.2707, tz: "Asia/Kolkata" },
  { id: "mumbai", city: "Mumbai", lat: 19.076, lng: 72.8777, tz: "Asia/Kolkata" },
  { id: "delhi", city: "New Delhi", lat: 28.6139, lng: 77.209, tz: "Asia/Kolkata" },
  { id: "dallas", city: "Dallas", lat: 32.7767, lng: -96.797, tz: "America/Chicago" },
  { id: "edison", city: "Edison, NJ", lat: 40.5187, lng: -74.4121, tz: "America/New_York" },
  { id: "san-jose", city: "San Jose", lat: 37.3382, lng: -121.8863, tz: "America/Los_Angeles" },
  { id: "london", city: "London", lat: 51.5072, lng: -0.1276, tz: "Europe/London" },
  { id: "singapore", city: "Singapore", lat: 1.3521, lng: 103.8198, tz: "Asia/Singapore" },
  { id: "sydney", city: "Sydney", lat: -33.8688, lng: 151.2093, tz: "Australia/Sydney" },
];

export const DEFAULT_PLACE = PLACES[0]!;

/** Today's date and current HH:MM in `tz` — what the ritual-time form starts with. */
export function nowIn(tz: string, now = new Date()): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}
