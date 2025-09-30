import axios, { InternalAxiosRequestConfig, AxiosHeaders } from "axios";

const CLIENT_ID = "11927941975098930674";
const CLIENT_SECRET = "76802CC62B248CDA1303906DADE9D1CD";
const TOKEN_URL = "https://deployment.tekclansolutions.com:8443/prweb/PRRestService/oauth2/v1/token";

let accessToken: string | null = null;
let tokenExpiry: number | null = null;

async function fetchOAuthToken() {
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const params = new URLSearchParams();
  params.append("grant_type", "client_credentials");
  params.append("client_id", CLIENT_ID);
  params.append("client_secret", CLIENT_SECRET);

  try {
    const response = await axios.post(TOKEN_URL, params, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      withCredentials: true,  // Important: allow cookies here too if backend sets cookie on token response
    });

    accessToken = response.data.access_token;
    const expiresIn = response.data.expires_in;
    tokenExpiry = Date.now() + expiresIn * 1000 - 60000; // 1 minute early refresh
    return accessToken;
  } catch (error) {
    throw new Error("Failed to fetch OAuth token");
  }
}

const apiClient = axios.create({
  baseURL: "https://deployment.tekclansolutions.com:8443/prweb/api/EventService/V1",
  timeout: 10000,
  withCredentials: true,  // Critical: send cookies with every request
});

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await fetchOAuthToken();

    if (!config.headers) {
      config.headers = new AxiosHeaders();
    } else if (!(config.headers instanceof AxiosHeaders)) {
      config.headers = new AxiosHeaders(config.headers);
    }

    config.headers.set("Authorization", `Bearer ${token}`);
    config.headers.set("clientAuthentication", "header");
    config.headers.set("clientSecret", CLIENT_SECRET);
    config.headers.set("clientId", CLIENT_ID);

    return config;
  }
);

// Exported API functions
export async function signUp(user: any) {
  return apiClient.post("/SignUp", user);
}

export async function logIn(credentials: { Email: string; Password: string }) {
  return apiClient.get("/Login", {
    params: {
      Email: credentials.Email,
      Password: credentials.Password,
    },
    withCredentials: true, // Ensure cookie is sent/received here as well
  });
}

export async function getEventList() {
  return apiClient.get("/EventList", { withCredentials: true });
}

export async function registerEvents(selectedEvents: { EventID: string }[]) {
  return apiClient.post("/Registration", { EventList: selectedEvents }, { withCredentials: true });
}

export async function getRegistrationResult() {
  return apiClient.get("/RegistrationResult", { withCredentials: true });
}

export async function logout() {
  return apiClient.get("/Logout", { withCredentials: true });
}
