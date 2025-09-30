// server.cjs
const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(express.json());

// OAuth2 config (keep secret here, NOT in frontend)
const CLIENT_ID = "11927941975098930674";
const CLIENT_SECRET = "76802CC62B248CDA1303906DADE9D1CD";
const TOKEN_URL =
  "https://deployment.tekclansolutions.com:8443/prweb/PRRestService/oauth2/v1/token";

// Token cache
let accessToken = null;
let tokenExpiry = null;

// Fetch OAuth2 token
async function fetchOAuthToken() {
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const params = new URLSearchParams();
  params.append("grant_type", "client_credentials");
  params.append("client_id", CLIENT_ID);
  params.append("client_secret", CLIENT_SECRET);

  const response = await axios.post(TOKEN_URL, params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  accessToken = response.data.access_token;
  const expiresIn = response.data.expires_in;
  tokenExpiry = Date.now() + expiresIn * 1000 - 60000; // refresh 1 min early
  return accessToken;
}

// Allow your frontend
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// Proxy for EventService API
app.use(
  "/api",
  createProxyMiddleware({
    target: "https://deployment.tekclansolutions.com:8443",
    changeOrigin: true,
    secure: false,
    pathRewrite: {
      "^/api": "/prweb/api/EventService/V1",
    },
    async onProxyReq(proxyReq, req, res) {
      // Inject OAuth token
      const token = await fetchOAuthToken();
      proxyReq.setHeader("Authorization", `Bearer ${token}`);
      proxyReq.setHeader("clientAuthentication", "header");
      proxyReq.setHeader("clientSecret", CLIENT_SECRET);
      proxyReq.setHeader("clientId", CLIENT_ID);
    },
    onProxyRes(proxyRes, req, res) {
      proxyRes.headers["Access-Control-Allow-Origin"] =
        "http://localhost:3000";
      proxyRes.headers["Access-Control-Allow-Credentials"] = "true";
      proxyRes.headers["Access-Control-Allow-Headers"] =
        "Content-Type, Authorization, clientAuthentication, clientSecret, clientId";
    },
  })
);

app.listen(5001, () => {
  console.log("Proxy listening on http://localhost:5001");
});
