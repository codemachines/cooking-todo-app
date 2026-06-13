import React from "react";
import { 
  Box, Card, CardContent, Typography, LinearProgress, 
  List, ListItem, ListItemIcon, ListItemText, Grid, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip 
} from "@mui/material";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";

export default function BudgetWidget({ analysis, targetBudget, substitutions }) {
  if (!analysis) return null;

  const totalCost = analysis.totalCost || 0;
  const isFeasible = analysis.isFeasible !== false;
  const percentage = Math.min((totalCost / (targetBudget || 1)) * 100, 100);

  // Status color variables
  const statusColor = isFeasible ? "#10b981" : "#ef4444";
  const progressColor = isFeasible ? "success" : "error";

  return (
    <Card 
      sx={{ 
        background: "rgba(30, 41, 59, 0.5)", 
        backdropFilter: "blur(12px)",
        borderRadius: "16px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        color: "#f8fafc",
        height: "100%",
        mb: 4
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography 
          variant="h6" 
          gutterBottom 
          sx={{ fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: 1, mb: 3 }}
        >
          <AccountBalanceWalletIcon sx={{ fontSize: 20 }} /> Budget Feasibility Analysis
        </Typography>

        <Grid container spacing={4}>
          {/* Budget Meter */}
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 2, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <Typography variant="body2" sx={{ color: "#94a3b8" }}>
                Daily Cost Comparison:
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: statusColor }}>
                ₹{totalCost.toFixed(2)} <span style={{ fontSize: "0.85rem", color: "#64748b", fontWeight: 500 }}>of ₹{targetBudget.toFixed(2)} limit</span>
              </Typography>
            </Box>

            <LinearProgress 
              variant="determinate" 
              value={percentage} 
              color={progressColor}
              sx={{ 
                height: 10, 
                borderRadius: 5, 
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                mb: 3
              }} 
            />

            <Box 
              sx={{ 
                p: 2, 
                borderRadius: "12px", 
                backgroundColor: isFeasible ? "rgba(16, 185, 129, 0.05)" : "rgba(239, 68, 68, 0.05)",
                border: `1px solid ${isFeasible ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)"}`,
                display: "flex",
                gap: 1.5,
                mb: 2
              }}
            >
              {isFeasible ? (
                <CheckCircleOutlinedIcon sx={{ color: "#10b981", mt: "2px" }} />
              ) : (
                <ErrorOutlinedIcon sx={{ color: "#ef4444", mt: "2px" }} />
              )}
              <Typography variant="body2" sx={{ color: "#cbd5e1", lineHeight: 1.4 }}>
                {analysis.statusMessage}
              </Typography>
            </Box>
          </Grid>

          {/* AI Tips */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#f59e0b", display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <LightbulbIcon sx={{ fontSize: 18 }} /> AI Smart Savings Tips
            </Typography>
            
            <List dense sx={{ pl: 0, py: 0 }}>
              {(analysis.savingTips || []).map((tip, index) => (
                <ListItem key={index} alignItems="flex-start" sx={{ px: 0, py: 0.5 }}>
                  <ListItemIcon sx={{ minWidth: "28px", mt: "4px" }}>
                    <CheckCircleOutlinedIcon sx={{ fontSize: "14px", color: "#f59e0b" }} />
                  </ListItemIcon>
                  <ListItemText 
                    primary={<Typography variant="body2" sx={{ color: "#cbd5e1" }}>{tip}</Typography>} 
                  />
                </ListItem>
              ))}
            </List>
          </Grid>
        </Grid>

        {/* Substitutions Section */}
        {substitutions && substitutions.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Divider sx={{ borderColor: "rgba(255,255,255,0.06)", mb: 3 }} />
            
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <SwapHorizIcon sx={{ fontSize: 20 }} /> Recommended Ingredient Substitutions
            </Typography>

            <TableContainer 
              component={Paper} 
              sx={{ 
                background: "rgba(15, 23, 42, 0.4)", 
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: "10px",
                boxShadow: "none"
              }}
            >
              <Table size="small" aria-label="ingredient substitutions table">
                <TableHead sx={{ backgroundColor: "rgba(16, 185, 129, 0.05)" }}>
                  <TableRow>
                    <TableCell sx={{ color: "#f59e0b", fontWeight: 700, borderColor: "rgba(255,255,255,0.05)" }}>Original Ingredient</TableCell>
                    <TableCell sx={{ color: "#10b981", fontWeight: 700, borderColor: "rgba(255,255,255,0.05)" }}>Smart Substitute</TableCell>
                    <TableCell sx={{ color: "#94a3b8", fontWeight: 700, borderColor: "rgba(255,255,255,0.05)" }}>Reason / Purpose</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {substitutions.map((sub, index) => (
                    <TableRow key={index} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      <TableCell sx={{ color: "#cbd5e1", borderColor: "rgba(255,255,255,0.05)", fontWeight: 500 }}>
                        {sub.original}
                      </TableCell>
                      <TableCell sx={{ color: "#34d399", borderColor: "rgba(255,255,255,0.05)", fontWeight: 600 }}>
                        {sub.substitute}
                      </TableCell>
                      <TableCell sx={{ color: "#94a3b8", borderColor: "rgba(255,255,255,0.05)", fontSize: "0.8rem" }}>
                        {sub.reason}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
