// Cookie options shared by the whole site auth flow:
// 7 days to match the Sanctum token lifetime, and `secure` only
// on https (a `secure` cookie is never sent over plain http, so
// local development over http would silently lose the session).
export const cookieOptions = {
  expires: 7,
  secure:
    typeof window !== "undefined" &&
    window.location.protocol === "https:",
  sameSite: "lax",
};
