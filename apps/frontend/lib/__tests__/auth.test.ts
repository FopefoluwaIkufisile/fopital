import { describe, test, expect } from "vitest";

// A dummy JWT parsing function to mimic your AuthContext decoder
const decodeToken = (token: string | null) => {
  if (!token) return null;
  try {
    const payloadPart = token.split(".")[1] || "";
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    const payload = JSON.parse(json);
    return {
      email: payload.email,
      username: payload.username,
    };
  } catch {
    return null;
  }
};

describe("Auth Token Decoder Utility", () => {
  test("should return null if token is completely empty", () => {
    const result = decodeToken(null);
    expect(result).toBeNull();
  });

  test("should return null if an invalid/corrupted token string is passed", () => {
    const result = decodeToken("not-a-real-jwt-token");
    expect(result).toBeNull();
  });

  test("should correctly extract payload details from a valid structured token Base64 block", () => {
    // A mock JWT payload structure for: {"email":"test@fopital.com","username":"tester12"}
    const mockPayload =
      "eyJlbWFpbCI6InRlc3RAZm9waXRhbC5jb20iLCJ1c2VybmFtZSI6InRlc3RlcjEyIn0=";
    const fakeJwt = `header.${mockPayload}.signature`;

    const result = decodeToken(fakeJwt);

    // This is the assertion checking if the code behaved exactly as expected
    expect(result).toEqual({
      email: "test@fopital.com",
      username: "tester12",
    });
  });
});
