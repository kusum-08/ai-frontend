import React from "react";
import { Container, Typography } from "@mui/material";
import UnifiedAI from "./components/UnifiedAI";
import Login from "./components/Login";
import Signup from "./components/Signup";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// 🔹 Only allow access if token exists
function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

// 🔹 If token exists, redirect to main app
function AuthRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? <Navigate to="/" /> : children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Protected Main Page */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Container maxWidth="md" sx={{ py: 4 }}>
                <Typography variant="h4" align="center" gutterBottom>
                  AI Assistant with PDF & Chat
                </Typography>
                <UnifiedAI />
              </Container>
            </PrivateRoute>
          }
        />

        {/* Auth Pages */}
        <Route
          path="/login"
          element={
            <AuthRoute>
              <Login />
            </AuthRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <AuthRoute>
              <Signup />
            </AuthRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
