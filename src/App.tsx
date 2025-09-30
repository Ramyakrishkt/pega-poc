import React, { useState } from "react";
import {
  signUp,
  logIn,
  getEventList,
  registerEvents,
  getRegistrationResult,
  logout,
} from "./api";
import { User, Event } from "./types";
import {
  Container,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  Card,
  CardContent,
  Box,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
} from "@mui/material";

function App() {
  const [authStep, setAuthStep] = useState<"signup" | "login">("login");
  const [user, setUser] = useState<Partial<User>>({});
  const [login, setLogin] = useState<{ Email: string; Password: string }>({
    Email: "",
    Password: "",
  });
  const [step, setStep] = useState(0); // 0=auth, 2=events, 3=registration
  const [events, setEvents] = useState<Event[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [registration, setRegistration] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const validateEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);

  // Sign Up Handler
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!user.Email || !validateEmail(user.Email)) {
      setError("Please enter a valid email.");
      return;
    }
    if (!user.Password || user.Password.length < 5) {
      setError("Password must be at least 5 characters.");
      return;
    }
    try {
      await signUp(user as User);
      setMessage("Sign up successful. Please login.");
      setAuthStep("login");
      setError("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Sign up failed. Please try again.");
    }
  };

  // Login Handler
  const handleLogIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!login.Email || !validateEmail(login.Email)) {
      setError("Please enter a valid email.");
      return;
    }
    if (!login.Password) {
      setError("Password is required.");
      return;
    }
    try {
      const res = await logIn(login);
      const msg = res.data?.message?.trim().toLowerCase() || res.data?.toLowerCase() || "";
      if (msg.includes("login done successfully")) {
        setMessage("Login successful.");
        setStep(2);
        handleFetchEvents();
        setError("");
      } else {
        setError("Invalid credentials. Please check your password or sign up if you are not registered.");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message?.toLowerCase() || "";
      if (msg.includes("not registered") || msg.includes("not found")) {
        setError("User not registered. Please sign up.");
      } else {
        setError(err?.response?.data?.message || "Invalid credentials or user not registered. Please sign up.");
      }
    }
  };

  // Fetch Events
  const handleFetchEvents = async () => {
    try {
      const res = await getEventList();
      setEvents(res?.data?.pxResults || []);
      setMessage("");
    } catch {
      setMessage("Failed to load events.");
    }
  };

  // Register Event
  const handleRegister = async () => {
    try {
      await registerEvents(selected.map((id) => ({ EventID: id })));
      setMessage("Registration submitted.");
      setStep(3);
      setRegistration(null);
      handleGetRegistration();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Registration failed. Please try again.");
    }
  };

  // Fetch Registration Details
  const handleGetRegistration = async () => {
    try {
      const res = await getRegistrationResult();
      setRegistration(res.data);
      setMessage("");
    } catch {
      setMessage("Could not get registration details.");
    }
  };

  // Logout
  const handleLogout = async () => {
    await logout();
    setStep(0);
    setMessage("Logged out.");
    setAuthStep("login");
    setSelected([]);
    setEvents([]);
    setRegistration(null);
    setUser({});
    setLogin({ Email: "", Password: "" });
  };

  // Back to Events List
  const handleBackToEvents = () => {
    setStep(2);
    setRegistration(null);
    setMessage("");
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 6, mb: 6 }}>
      <Typography variant="h3" align="center" fontWeight={800} color="primary" gutterBottom>
        Hello, Friends!
      </Typography>
      {message && <Alert severity="info" sx={{ mb: 2 }}>{message}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Authentication */}
      {step === 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box display="flex" justifyContent="center" mb={2}>
              <Button
                variant={authStep === "signup" ? "contained" : "outlined"}
                color="primary"
                onClick={() => setAuthStep("signup")}
                sx={{ mr: 1 }}
              >
                Sign Up
              </Button>
              <Button
                variant={authStep === "login" ? "contained" : "outlined"}
                color="primary"
                onClick={() => setAuthStep("login")}
              >
                Login
              </Button>
            </Box>

            {authStep === "signup" && (
              <Box component="form" onSubmit={handleSignUp}>
                <TextField label="Name" fullWidth required margin="normal"
                  value={user.Name || ""} onChange={e => setUser(u => ({ ...u, Name: e.target.value }))} />
                <TextField label="Mobile" fullWidth required margin="normal"
                  value={user.MobileNumber || ""} onChange={e => setUser(u => ({ ...u, MobileNumber: e.target.value }))} />
                <TextField label="Email" type="email" fullWidth required margin="normal"
                  value={user.Email || ""} onChange={e => setUser(u => ({ ...u, Email: e.target.value }))} />
                <TextField label="Company/College" fullWidth required margin="normal"
                  value={user.CompanyCollege || ""} onChange={e => setUser(u => ({ ...u, CompanyCollege: e.target.value }))} />
                <TextField label="Address" fullWidth required margin="normal"
                  value={user.ContactAddress || ""} onChange={e => setUser(u => ({ ...u, ContactAddress: e.target.value }))} />
                <TextField label="Password" type="password" fullWidth required margin="normal"
                  value={user.Password || ""} onChange={e => setUser(u => ({ ...u, Password: e.target.value }))} />
                <FormControl fullWidth required margin="normal">
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={user.ParticipantType || ""}
                    onChange={e => setUser(u => ({ ...u, ParticipantType: e.target.value }))}
                  >
                    <MenuItem value="Student">Student</MenuItem>
                    <MenuItem value="Employee">Employee</MenuItem>
                  </Select>
                </FormControl>
                <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
                  Sign Up
                </Button>
              </Box>
            )}

            {authStep === "login" && (
              <Box component="form" onSubmit={handleLogIn}>
                <TextField label="Email" type="email" fullWidth required margin="normal"
                  value={login.Email || ""} onChange={e => setLogin(l => ({ ...l, Email: e.target.value }))} />
                <TextField label="Password" type="password" fullWidth required margin="normal"
                  value={login.Password || ""} onChange={e => setLogin(l => ({ ...l, Password: e.target.value }))} />
                <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>
                  Login
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Event List */}
      {step === 2 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" color="primary" fontWeight={700} gutterBottom>
              Event List
            </Typography>
            {events.length > 0 ? (
              <Box>
                {events.map(ev => (
                  <Card key={ev.EventID} variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Box display="flex" alignItems="center">
                        <input
                          type="checkbox"
                          value={ev.EventID}
                          checked={selected.includes(ev.EventID)}
                          onChange={e =>
                            setSelected(sel =>
                              e.target.checked
                                ? [...sel, ev.EventID]
                                : sel.filter(id => id !== ev.EventID)
                            )
                          }
                          style={{ marginRight: 12 }}
                        />
                        <Typography variant="subtitle1" fontWeight={700} sx={{ mr: 2 }} color="primary">
                          {ev.EventName}
                        </Typography>
                        <Typography variant="body2" sx={{ mr: 2 }}>{ev.EventTopic}</Typography>
                        <Typography variant="body2" sx={{ mr: 2 }}>{ev.EventDate}</Typography>
                        <Typography variant="body2">{ev.Speaker}</Typography>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
                <Button variant="contained" color="primary" onClick={handleRegister} disabled={selected.length === 0} sx={{ mt: 2 }}>
                  Register for Selected
                </Button>
                <Button variant="outlined" color="primary" onClick={() => setStep(0)} sx={{ mt: 2, ml: 2 }}>
                  Back
                </Button>
              </Box>
            ) : (
              <Box display="flex" justifyContent="center" alignItems="center" minHeight={100}>
                <CircularProgress color="primary" />
                <Typography sx={{ ml: 2 }}>Loading events...</Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Registration Details */}
      {step === 3 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" color="primary" fontWeight={700} gutterBottom>
              Registration
            </Typography>
            {!registration ? (
              <Box display="flex" justifyContent="center" alignItems="center" minHeight={100}>
                <CircularProgress color="primary" />
                <Typography sx={{ ml: 2 }}>Fetching registration details...</Typography>
              </Box>
            ) : (
              <Box sx={{ background: '#f7fbff', borderRadius: 2, p: 2, mb: 2, border: '1px solid #e1edff' }}>
                <Typography><strong>Name:</strong> {registration.Name}</Typography>
                <Typography><strong>Organization:</strong> {registration.OrganizationName}</Typography>
                <Typography><strong>Contact:</strong> {registration.ContactAddress}</Typography>
                <Typography><strong>Email:</strong> {registration.Email}</Typography>
                <Typography><strong>Mobile:</strong> {registration.MobileNumber}</Typography>
                <Typography><strong>ParticipantType:</strong> {registration.ParticipantType}</Typography>
                <Typography variant="h6" color="primary" fontWeight={700} sx={{ mt: 2 }}>Events:</Typography>
                <ul>
                  {registration.pxResults?.map((ev: any) => (
                    <li key={ev.EventID}>
                      <Typography>
                        {ev.EventName} ({ev.EventTopic}) on {ev.EventDate} at {ev.EventTime}
                      </Typography>
                      <Typography variant="body2">Status: {ev.RegistrationStatus}, Speaker: {ev.Speaker}</Typography>
                    </li>
                  ))}
                </ul>
                <Button variant="outlined" color="primary" onClick={handleBackToEvents} sx={{ mt: 2, mr: 2 }}>
                  Back
                </Button>
                <Button variant="contained" color="secondary" onClick={handleLogout} sx={{ mt: 2 }}>
                  Logout
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      )}
    </Container>
  );
}

export default App;
