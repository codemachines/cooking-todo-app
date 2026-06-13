import React, { useState } from "react";
import { 
  Box, Card, CardContent, Typography, TextField, 
  Button, MenuItem, FormControl, InputLabel, Select, Grid, InputAdornment 
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

export default function PlannerForm({ onSubmit, loading }) {
  const [dayContext, setDayContext] = useState("");
  const [diet, setDiet] = useState("none");
  const [prepTime, setPrepTime] = useState(30);
  const [budget, setBudget] = useState(500);

  const [errors, setErrors] = useState({});

  const validate = () => {
    const tempErrors = {};
    if (!dayContext.trim()) {
      tempErrors.dayContext = "Please describe your day context (e.g., 'busy workday, low energy').";
    } else if (dayContext.trim().length < 5) {
      tempErrors.dayContext = "Provide a bit more detail about your day.";
    }

    if (!budget || budget <= 0) {
      tempErrors.budget = "Please enter a valid target budget greater than ₹0.";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit({
        dayContext,
        diet,
        prepTime: Number(prepTime),
        budget: Number(budget)
      });
    }
  };

  return (
    <Card 
      sx={{ 
        background: "rgba(30, 41, 59, 0.7)", 
        backdropFilter: "blur(12px)",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#f8fafc",
        mb: 4
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography 
          variant="h6" 
          gutterBottom 
          sx={{ fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: 1 }}
        >
          <AutoAwesomeIcon sx={{ fontSize: 20 }} /> Tell AI About Your Day
        </Typography>
        <Typography variant="body2" sx={{ color: "#94a3b8", mb: 3 }}>
          Describe your schedule, energy level, or cravings, and AI will prepare a tailored culinary routine.
        </Typography>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="How is your day going? What is your schedule?"
                placeholder="Example: I have a super busy day with back-to-back meetings until 6pm. I will be very tired and need a quick but warm dinner, and low cleanup."
                value={dayContext}
                onChange={(e) => setDayContext(e.target.value)}
                error={!!errors.dayContext}
                helperText={errors.dayContext}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: "#f8fafc",
                    backgroundColor: "#0f172a",
                    "& fieldset": { borderColor: "rgba(255,255,255,0.15)" },
                    "&:hover fieldset": { borderColor: "#10b981" },
                    "&.Mui-focused fieldset": { borderColor: "#10b981" },
                  },
                  "& .MuiInputLabel-root": { color: "#94a3b8" },
                  "& .MuiInputLabel-root.Mui-focused": { color: "#10b981" },
                  "& .MuiFormHelperText-root": { color: "#f87171" }
                }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel id="diet-label" sx={{ color: "#94a3b8", "&.Mui-focused": { color: "#10b981" } }}>
                  Diet Type
                </InputLabel>
                <Select
                  labelId="diet-label"
                  label="Diet Type"
                  value={diet}
                  onChange={(e) => setDiet(e.target.value)}
                  sx={{
                    color: "#f8fafc",
                    backgroundColor: "#0f172a",
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#10b981" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#10b981" },
                    "& .MuiSvgIcon-root": { color: "#94a3b8" }
                  }}
                >
                  <MenuItem value="none">None (Standard)</MenuItem>
                  <MenuItem value="vegan">Vegan</MenuItem>
                  <MenuItem value="vegetarian">Vegetarian</MenuItem>
                  <MenuItem value="keto">Keto (Low Carb)</MenuItem>
                  <MenuItem value="gluten-free">Gluten-Free</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel id="preptime-label" sx={{ color: "#94a3b8", "&.Mui-focused": { color: "#10b981" } }}>
                  Max Prep Time (Per Meal)
                </InputLabel>
                <Select
                  labelId="preptime-label"
                  label="Max Prep Time (Per Meal)"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  sx={{
                    color: "#f8fafc",
                    backgroundColor: "#0f172a",
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#10b981" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#10b981" },
                    "& .MuiSvgIcon-root": { color: "#94a3b8" }
                  }}
                >
                  <MenuItem value={10}>10 minutes</MenuItem>
                  <MenuItem value={15}>15 minutes</MenuItem>
                  <MenuItem value={30}>30 minutes</MenuItem>
                  <MenuItem value={45}>45 minutes</MenuItem>
                  <MenuItem value={60}>1 hour</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Target Daily Budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                error={!!errors.budget}
                helperText={errors.budget}
                InputProps={{
                  startAdornment: <InputAdornment position="start" sx={{ "& .MuiTypography-root": { color: "#94a3b8" } }}>₹</InputAdornment>,
                  inputProps: { min: 1 }
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    color: "#f8fafc",
                    backgroundColor: "#0f172a",
                    "& fieldset": { borderColor: "rgba(255,255,255,0.15)" },
                    "&:hover fieldset": { borderColor: "#10b981" },
                    "&.Mui-focused fieldset": { borderColor: "#10b981" },
                  },
                  "& .MuiInputLabel-root": { color: "#94a3b8" },
                  "& .MuiInputLabel-root.Mui-focused": { color: "#10b981" },
                  "& .MuiFormHelperText-root": { color: "#f87171" }
                }}
              />
            </Grid>

            <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{
                  backgroundColor: "#10b981",
                  "&:hover": { backgroundColor: "#059669" },
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "1rem",
                  px: 4,
                  py: 1.2,
                  borderRadius: "8px",
                  boxShadow: "0 4px 14px 0 rgba(16, 185, 129, 0.4)",
                  "&.Mui-disabled": {
                    backgroundColor: "rgba(16, 185, 129, 0.3)",
                    color: "rgba(255, 255, 255, 0.4)"
                  }
                }}
                startIcon={<AutoAwesomeIcon />}
              >
                {loading ? "Generating Culinary Routine..." : "Generate Meal Plan"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </CardContent>
    </Card>
  );
}
