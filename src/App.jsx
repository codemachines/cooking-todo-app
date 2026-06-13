import React, { useState, useEffect } from "react";
import { 
  ThemeProvider, createTheme, CssBaseline, 
  Container, Box, Grid, CircularProgress, Typography, Alert, Fade 
} from "@mui/material";

// Import custom components
import Header from "./components/Header";
import SettingsModal from "./components/SettingsModal";
import PlannerForm from "./components/PlannerForm";
import MealPlanCard from "./components/MealPlanCard";
import CookingTodoList from "./components/CookingTodoList";
import GroceryList from "./components/GroceryList";
import BudgetWidget from "./components/BudgetWidget";

// Import service
import { generateMealPlan } from "./services/geminiService";

// Setup Material UI theme tokens
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#10b981", // Emerald Green
    },
    secondary: {
      main: "#f59e0b", // Amber/Gold
    },
    background: {
      default: "#0f172a", // Slate 900
      paper: "#1e293b", // Slate 800
    },
    text: {
      primary: "#f8fafc",
      secondary: "#94a3b8",
    },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h5: {
      fontWeight: 800,
    },
    h6: {
      fontWeight: 700,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  },
});

export default function App() {
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_GEMINI_API_KEY || "");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [plan, setPlan] = useState(null);
  const [submittedInputs, setSubmittedInputs] = useState(null);

  // Load API key from local storage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem("gemini_api_key") || import.meta.env.VITE_GEMINI_API_KEY || "";
    setApiKey(savedKey);
  }, []);

  const handleSaveApiKey = (key) => {
    setApiKey(key);
    if (key.trim()) {
      localStorage.setItem("gemini_api_key", key.trim());
    } else {
      localStorage.removeItem("gemini_api_key");
    }
  };

  const handleGeneratePlan = async (inputs) => {
    setLoading(true);
    setError(null);
    setSubmittedInputs(inputs);
    
    try {
      const result = await generateMealPlan(apiKey, inputs);
      setPlan(result);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to generate meal plan. Please verify your internet connection or API Key.");
    } finally {
      setLoading(false);
    }
  };

  const isLive = apiKey && apiKey.trim().length > 0;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", pb: 6 }}>
        
        {/* Navigation Bar */}
        <Header 
          isLive={isLive} 
          onOpenSettings={() => setSettingsOpen(true)} 
        />

        <Container maxWidth="lg" sx={{ mt: 4, flexGrow: 1 }}>
          
          {/* Instructions Alert on first visit */}
          {!isLive && !plan && (
            <Alert 
              severity="info" 
              sx={{ 
                mb: 3, 
                borderRadius: "12px", 
                backgroundColor: "rgba(2, 132, 199, 0.1)", 
                border: "1px solid rgba(2, 132, 199, 0.2)",
                color: "#7dd3fc"
              }}
            >
              <strong>Running in Mock Mode:</strong> You haven't added a Gemini API key yet. 
              The app will generate high-fidelity mock routines instantly. Click the 
              <strong> Gear Icon</strong> in the top right to paste your Gemini API key and switch to live AI.
            </Alert>
          )}

          {/* User Input Day Form */}
          <PlannerForm onSubmit={handleGeneratePlan} loading={loading} />

          {/* Loader Overlay */}
          {loading && (
            <Box 
              sx={{ 
                display: "flex", 
                flexDirection: "column", 
                alignItems: "center", 
                justifyContent: "center", 
                py: 8,
                gap: 2
              }}
            >
              <CircularProgress color="primary" size={50} thickness={4.5} />
              <Typography variant="body1" sx={{ color: "#cbd5e1", fontWeight: 600 }}>
                {isLive ? "Invoking Gemini to craft your custom meals..." : "Simulating mock culinary routing..."}
              </Typography>
            </Box>
          )}

          {/* Error Alert */}
          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 4, borderRadius: "12px" }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {/* Generated Plan Output */}
          {plan && !loading && (
            <Fade in={!!plan} timeout={500}>
              <Box>
                {/* 1. Meal Selection Cards */}
                <MealPlanCard plan={plan} />

                {/* 2. Checklist & Grocery List (Side by Side Grid) */}
                <Grid container spacing={4} sx={{ mb: 4 }}>
                  <Grid item xs={12} md={6}>
                    <CookingTodoList plan={plan} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <GroceryList groceryList={plan.groceryList} />
                  </Grid>
                </Grid>

                {/* 3. Budget Widget & Substitutions */}
                <BudgetWidget 
                  analysis={plan.budgetAnalysis} 
                  targetBudget={submittedInputs?.budget || 25} 
                  substitutions={plan.substitutions}
                />
              </Box>
            </Fade>
          )}

        </Container>

        {/* API Settings dialog modal */}
        <SettingsModal 
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          apiKey={apiKey}
          onSave={handleSaveApiKey}
        />

      </Box>
    </ThemeProvider>
  );
}
