import React, { useState } from "react";
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, Typography, Box, List, ListItem, 
  ListItemIcon, ListItemText, InputAdornment, IconButton, Alert, Link 
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import KeyIcon from "@mui/icons-material/Key";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

export default function SettingsModal({ open, onClose, apiKey, onSave }) {
  const [keyInput, setKeyInput] = useState(apiKey || "");
  const [showKey, setShowKey] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const handleSave = () => {
    onSave(keyInput);
    if (keyInput.trim() !== "") {
      setStatusMsg({ type: "success", text: "API key saved successfully! Live Gemini Mode is active." });
      setTimeout(() => {
        setStatusMsg({ type: "", text: "" });
        onClose();
      }, 1200);
    } else {
      setStatusMsg({ type: "info", text: "API key cleared. Switched to Mock Planning Mode." });
      setTimeout(() => {
        setStatusMsg({ type: "", text: "" });
        onClose();
      }, 1200);
    }
  };

  const handleToggleShowKey = () => {
    setShowKey(!showKey);
  };

  const steps = [
    { text: "Go to Google AI Studio", link: "https://aistudio.google.com/" },
    { text: "Sign in with your standard Google Account." },
    { text: "Click the prominent 'Create API Key' button in the top left sidebar." },
    { text: "Select 'Create API Key in new project' (or select an existing Cloud project)." },
    { text: "Copy the generated string key (starts with 'AIzaSy...') and paste it here." }
  ];

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      aria-labelledby="api-settings-title"
      PaperProps={{
        sx: {
          background: "#1e293b",
          backgroundImage: "none",
          borderRadius: "16px",
          color: "#f8fafc",
          width: "100%",
          maxWidth: "500px",
          p: 1
        }
      }}
    >
      <DialogTitle id="api-settings-title" sx={{ fontWeight: 700, pb: 1, display: "flex", alignItems: "center", gap: 1 }}>
        <KeyIcon sx={{ color: "#10b981" }} /> Gemini API Configuration
      </DialogTitle>
      
      <DialogContent dividers sx={{ borderColor: "rgba(255,255,255,0.08)", pb: 2 }}>
        <Typography variant="body2" sx={{ color: "#94a3b8", mb: 3 }}>
          To generate recipes in real time, you can provide your own Gemini API key. 
          Your key is saved locally in your browser and never leaves your computer.
        </Typography>

        {statusMsg.text && (
          <Alert severity={statusMsg.type} sx={{ mb: 2, borderRadius: "8px" }}>
            {statusMsg.text}
          </Alert>
        )}

        <TextField
          fullWidth
          label="Gemini API Key"
          variant="outlined"
          placeholder="AIzaSy..."
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          type={showKey ? "text" : "password"}
          sx={{
            mb: 3,
            "& .MuiOutlinedInput-root": {
              color: "#f8fafc",
              backgroundColor: "#0f172a",
              "& fieldset": { borderColor: "rgba(255,255,255,0.15)" },
              "&:hover fieldset": { borderColor: "#10b981" },
              "&.Mui-focused fieldset": { borderColor: "#10b981" },
            },
            "& .MuiInputLabel-root": { color: "#94a3b8" },
            "& .MuiInputLabel-root.Mui-focused": { color: "#10b981" }
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label="toggle key visibility"
                  onClick={handleToggleShowKey}
                  edge="end"
                  sx={{ color: "#94a3b8" }}
                >
                  {showKey ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "#f59e0b", mb: 1 }}>
          How to get a Gemini API Key:
        </Typography>

        <List dense sx={{ pl: 0 }}>
          {steps.map((step, idx) => (
            <ListItem key={idx} alignItems="flex-start" sx={{ px: 0, py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: "24px", mt: "6px" }}>
                <FiberManualRecordIcon sx={{ fontSize: "6px", color: "#10b981" }} />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Typography variant="body2" sx={{ color: "#cbd5e1" }}>
                    {step.link ? (
                      <Link 
                        href={step.link} 
                        target="_blank" 
                        rel="noopener"
                        sx={{ 
                          color: "#10b981", 
                          textDecoration: "underline", 
                          display: "inline-flex", 
                          alignItems: "center",
                          gap: 0.5,
                          fontWeight: 600,
                          "&:hover": { color: "#34d399" }
                        }}
                      >
                        {step.text} <OpenInNewIcon sx={{ fontSize: 14 }} />
                      </Link>
                    ) : (
                      step.text
                    )}
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ color: "#94a3b8" }}>
          Cancel
        </Button>
        <Button 
          onClick={handleSave} 
          variant="contained" 
          sx={{ 
            backgroundColor: "#10b981", 
            "&:hover": { backgroundColor: "#059669" },
            fontWeight: 600,
            borderRadius: "8px",
            px: 3
          }}
        >
          Save settings
        </Button>
      </DialogActions>
    </Dialog>
  );
}
