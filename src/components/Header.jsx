import React from "react";
import { AppBar, Toolbar, Typography, Button, Box, Chip, IconButton } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import SoupKitchenIcon from "@mui/icons-material/SoupKitchen";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

export default function Header({ isLive, onOpenSettings }) {
  return (
    <AppBar 
      position="static" 
      sx={{ 
        background: "rgba(15, 23, 42, 0.8)", 
        backdropFilter: "blur(8px)", 
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: "none"
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <SoupKitchenIcon sx={{ color: "#10b981", fontSize: 32 }} />
          <Typography 
            variant="h6" 
            component="h1" 
            sx={{ 
              fontWeight: 800, 
              letterSpacing: "-0.5px",
              background: "linear-gradient(90deg, #10b981, #f59e0b)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              userSelect: "none"
            }}
          >
            Antigravity Chef AI
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {isLive ? (
            <Chip 
              icon={<AutoAwesomeIcon sx={{ color: "#f59e0b !important", fontSize: "16px !important" }} />}
              label="Live Gemini Mode" 
              color="secondary"
              variant="outlined"
              size="small"
              sx={{ 
                borderColor: "#f59e0b", 
                color: "#f59e0b", 
                fontWeight: 600,
                backgroundColor: "rgba(245, 158, 11, 0.05)"
              }}
            />
          ) : (
            <Chip 
              label="Mock Planning Mode" 
              variant="outlined" 
              size="small"
              sx={{ 
                borderColor: "#64748b", 
                color: "#94a3b8", 
                fontWeight: 600,
                backgroundColor: "rgba(100, 116, 139, 0.05)"
              }}
            />
          )}

          <IconButton 
            color="primary" 
            onClick={onOpenSettings} 
            aria-label="open settings to configure Gemini API Key"
            sx={{ 
              color: "#10b981",
              border: "1px solid rgba(16, 185, 129, 0.2)",
              borderRadius: "12px",
              transition: "all 0.2s",
              "&:hover": {
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                borderColor: "#10b981"
              }
            }}
          >
            <SettingsIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
