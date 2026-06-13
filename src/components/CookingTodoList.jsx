import React, { useState } from "react";
import { 
  Box, Card, CardContent, Typography, Tabs, Tab, 
  List, ListItem, ListItemButton, ListItemIcon, Checkbox, ListItemText, Divider 
} from "@mui/material";
import ChecklistIcon from "@mui/icons-material/Checklist";

export default function CookingTodoList({ plan }) {
  const [activeTab, setActiveTab] = useState("breakfast");
  const [checkedSteps, setCheckedSteps] = useState({
    breakfast: {},
    lunch: {},
    dinner: {}
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleToggleStep = (meal, index) => () => {
    setCheckedSteps(prev => {
      const mealChecked = { ...prev[meal] };
      mealChecked[index] = !mealChecked[index];
      return {
        ...prev,
        [meal]: mealChecked
      };
    });
  };

  const renderStepsList = (mealType, mealData) => {
    const steps = mealData.steps || [];
    
    if (steps.length === 0) {
      return (
        <Typography variant="body2" sx={{ color: "#64748b", p: 2, textAlign: "center" }}>
          No steps generated for this meal.
        </Typography>
      );
    }

    return (
      <List sx={{ width: "100%", bgcolor: "transparent", py: 0 }}>
        {steps.map((step, index) => {
          const isChecked = !!checkedSteps[mealType][index];
          const labelId = `cooking-step-${mealType}-${index}`;

          return (
            <React.Fragment key={index}>
              <ListItem disablePadding>
                <ListItemButton 
                  onClick={handleToggleStep(mealType, index)} 
                  dense
                  sx={{ 
                    py: 1.5, 
                    px: 2,
                    borderRadius: "8px",
                    mb: 0.5,
                    backgroundColor: isChecked ? "rgba(255, 255, 255, 0.01)" : "transparent",
                    transition: "all 0.2s",
                    "&:hover": {
                      backgroundColor: "rgba(16, 185, 129, 0.05)"
                    }
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <Checkbox
                      edge="start"
                      checked={isChecked}
                      tabIndex={-1}
                      disableRipple
                      inputProps={{ "aria-labelledby": labelId }}
                      sx={{
                        color: "rgba(255, 255, 255, 0.3)",
                        "&.Mui-checked": {
                          color: "#10b981",
                        },
                      }}
                    />
                  </ListItemIcon>
                  <ListItemText
                    id={labelId}
                    primary={
                      <Typography 
                        variant="body1"
                        className={isChecked ? "todo-item-checked" : "todo-item-unchecked"}
                        sx={{ 
                          color: isChecked ? "#64748b" : "#cbd5e1",
                          fontSize: "0.95rem"
                        }}
                      >
                        {step}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
              {index < steps.length - 1 && (
                <Divider component="li" sx={{ borderColor: "rgba(255, 255, 255, 0.04)" }} />
              )}
            </React.Fragment>
          );
        })}
      </List>
    );
  };

  return (
    <Card 
      sx={{ 
        background: "rgba(30, 41, 59, 0.5)", 
        backdropFilter: "blur(12px)",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#f8fafc",
        height: "100%"
      }}
    >
      <CardContent sx={{ p: 3, display: "flex", flexDirection: "column", height: "100%" }}>
        <Typography 
          variant="h6" 
          gutterBottom 
          sx={{ fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: 1, mb: 2 }}
        >
          <ChecklistIcon sx={{ fontSize: 20 }} /> Cooking Checklist
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: "rgba(255, 255, 255, 0.08)", mb: 2 }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange} 
            aria-label="cooking meals checklist tabs"
            sx={{
              "& .MuiTabs-indicator": {
                backgroundColor: "#10b981",
              },
              "& .MuiTab-root": {
                color: "#94a3b8",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.9rem",
                "&.Mui-selected": {
                  color: "#10b981",
                }
              }
            }}
          >
            <Tab label="Breakfast" value="breakfast" />
            <Tab label="Lunch" value="lunch" />
            <Tab label="Dinner" value="dinner" />
          </Tabs>
        </Box>

        <Box sx={{ flexGrow: 1, overflowY: "auto", maxH: "400px" }}>
          {activeTab === "breakfast" && renderStepsList("breakfast", plan.breakfast)}
          {activeTab === "lunch" && renderStepsList("lunch", plan.lunch)}
          {activeTab === "dinner" && renderStepsList("dinner", plan.dinner)}
        </Box>
      </CardContent>
    </Card>
  );
}
