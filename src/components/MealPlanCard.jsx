import React from "react";
import { Grid, Card, CardContent, Typography, Box, Chip, Divider } from "@mui/material";
import BreakfastDiningIcon from "@mui/icons-material/BreakfastDining";
import LunchDiningIcon from "@mui/icons-material/LunchDining";
import DinnerDiningIcon from "@mui/icons-material/DinnerDining";
import TimerIcon from "@mui/icons-material/Timer";

const MEAL_ICONS = {
  breakfast: <BreakfastDiningIcon sx={{ fontSize: 24, color: "#10b981" }} />,
  lunch: <LunchDiningIcon sx={{ fontSize: 24, color: "#f59e0b" }} />,
  dinner: <DinnerDiningIcon sx={{ fontSize: 24, color: "#ef4444" }} />
};

const MEAL_THEME_GRADIENTS = {
  breakfast: "linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(16, 185, 129, 0.01) 100%)",
  lunch: "linear-gradient(135deg, rgba(245, 158, 11, 0.05) 0%, rgba(245, 158, 11, 0.01) 100%)",
  dinner: "linear-gradient(135deg, rgba(239, 68, 68, 0.05) 0%, rgba(239, 68, 68, 0.01) 100%)"
};

const MEAL_BORDER_HOVER = {
  breakfast: "rgba(16, 185, 129, 0.3)",
  lunch: "rgba(245, 158, 11, 0.3)",
  dinner: "rgba(239, 68, 68, 0.3)"
};

export default function MealPlanCard({ plan }) {
  const renderMealSection = (type, data) => {
    const totalTime = (data.prepTime || 0) + (data.cookTime || 0);

    return (
      <Grid item xs={12} md={4} key={type}>
        <Card 
          className="hover-glass"
          sx={{ 
            height: "100%",
            background: "rgba(30, 41, 59, 0.5)",
            backdropFilter: "blur(12px)",
            borderRadius: "16px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            color: "#f8fafc",
            backgroundImage: MEAL_THEME_GRADIENTS[type],
            display: "flex",
            flexDirection: "column",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              transform: "translateY(-4px)",
              borderColor: MEAL_BORDER_HOVER[type],
              boxShadow: `0 12px 20px -10px ${type === "breakfast" ? "rgba(16,185,129,0.15)" : type === "lunch" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)"}`
            }
          }}
        >
          <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
              <Chip 
                label={type.toUpperCase()} 
                size="small"
                sx={{ 
                  fontWeight: 800, 
                  backgroundColor: type === "breakfast" ? "rgba(16, 185, 129, 0.1)" : type === "lunch" ? "rgba(245, 158, 11, 0.1)" : "rgba(239, 68, 68, 0.1)",
                  color: type === "breakfast" ? "#34d399" : type === "lunch" ? "#fbbf24" : "#f87171",
                  border: `1px solid ${type === "breakfast" ? "rgba(16,185,129,0.2)" : type === "lunch" ? "rgba(245,158,11,0.2)" : "rgba(239,68,68,0.2)"}`,
                }}
              />
              {MEAL_ICONS[type]}
            </Box>

            <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.3 }}>
              {data.name || "Loading..."}
            </Typography>

            <Typography variant="body2" sx={{ color: "#94a3b8", mb: 3, flexGrow: 1 }}>
              {data.description || "No description provided."}
            </Typography>

            <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.06)", mb: 2 }} />

            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              <Chip 
                icon={<TimerIcon sx={{ fontSize: "14px !important", color: "#94a3b8" }} />}
                label={`Prep: ${data.prepTime}m`} 
                variant="outlined" 
                size="small"
                sx={{ color: "#cbd5e1", borderColor: "rgba(255,255,255,0.08)", fontSize: "0.75rem" }}
              />
              <Chip 
                icon={<TimerIcon sx={{ fontSize: "14px !important", color: "#94a3b8" }} />}
                label={`Cook: ${data.cookTime}m`} 
                variant="outlined" 
                size="small"
                sx={{ color: "#cbd5e1", borderColor: "rgba(255,255,255,0.08)", fontSize: "0.75rem" }}
              />
              <Chip 
                label={`Total: ${totalTime}m`} 
                size="small"
                sx={{ 
                  color: "#ffffff", 
                  backgroundColor: "rgba(100, 116, 139, 0.25)",
                  fontWeight: 600,
                  fontSize: "0.75rem"
                }}
              />
            </Box>
          </CardContent>
        </Card>
      </Grid>
    );
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 3, color: "#f8fafc", letterSpacing: "-0.5px" }}>
        Your Daily Culinary Routine
      </Typography>
      <Grid container spacing={3}>
        {renderMealSection("breakfast", plan.breakfast)}
        {renderMealSection("lunch", plan.lunch)}
        {renderMealSection("dinner", plan.dinner)}
      </Grid>
    </Box>
  );
}
