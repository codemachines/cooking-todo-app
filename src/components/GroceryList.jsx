import React, { useState, useEffect } from "react";
import { 
  Box, Card, CardContent, Typography, List, ListItem, 
  ListItemButton, ListItemIcon, Checkbox, ListItemText, ListSubheader, Chip, Grid, Button 
} from "@mui/material";
import ShoppingBasketIcon from "@mui/icons-material/ShoppingBasket";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

export default function GroceryList({ groceryList }) {
  const [checkedItems, setCheckedItems] = useState({});

  // Reset checked state when groceryList changes
  useEffect(() => {
    setCheckedItems({});
  }, [groceryList]);

  const handleToggleItem = (itemName) => () => {
    setCheckedItems(prev => ({
      ...prev,
      [itemName]: !prev[itemName]
    }));
  };

  const handleReset = () => {
    setCheckedItems({});
  };

  // Group groceries by category
  const groupedGroceries = (groceryList || []).reduce((groups, item) => {
    const category = item.category || "Other";
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(item);
    return groups;
  }, {});

  const categories = Object.keys(groupedGroceries);
  const totalItems = groceryList ? groceryList.length : 0;
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;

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
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
          <Box>
            <Typography 
              variant="h6" 
              gutterBottom 
              sx={{ fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: 1 }}
            >
              <ShoppingBasketIcon sx={{ fontSize: 20 }} /> Shopping Grocery List
            </Typography>
            <Typography variant="body2" sx={{ color: "#94a3b8" }}>
              Check off items as you gather them at the store.
            </Typography>
          </Box>
          {totalItems > 0 && (
            <Chip 
              icon={<CheckCircleIcon sx={{ fontSize: "14px !important", color: "#10b981 !important" }} />}
              label={`${checkedCount}/${totalItems} Got`}
              size="small"
              sx={{ 
                backgroundColor: "rgba(16, 185, 129, 0.1)", 
                color: "#10b981", 
                borderColor: "rgba(16, 185, 129, 0.2)",
                fontWeight: 600
              }}
            />
          )}
        </Box>

        {totalItems === 0 ? (
          <Typography variant="body2" sx={{ color: "#64748b", p: 4, textAlign: "center", flexGrow: 1 }}>
            No grocery list items generated. Submit the day planner above.
          </Typography>
        ) : (
          <>
            <Box sx={{ flexGrow: 1, overflowY: "auto", maxHeight: "400px", pr: 1 }}>
              <List subheader={<li />} sx={{ width: "100%", bgcolor: "transparent" }}>
                {categories.map((category) => (
                  <li key={category} style={{ backgroundColor: "transparent" }}>
                    <ul style={{ padding: 0, listStyle: "none" }}>
                      <ListSubheader 
                        sx={{ 
                          bgcolor: "rgba(30, 41, 59, 0.95)", 
                          color: "#f59e0b",
                          fontWeight: 700,
                          lineHeight: "36px",
                          borderRadius: "4px",
                          px: 1.5,
                          mt: 1,
                          fontSize: "0.85rem",
                          letterSpacing: "0.5px"
                        }}
                      >
                        {category.toUpperCase()}
                      </ListSubheader>
                      {groupedGroceries[category].map((item) => {
                        const isChecked = !!checkedItems[item.name];
                        const labelId = `grocery-item-${item.name}`;

                        return (
                          <ListItem key={item.name} disablePadding sx={{ py: 0.25 }}>
                            <ListItemButton 
                              onClick={handleToggleItem(item.name)} 
                              dense
                              sx={{ 
                                borderRadius: "6px",
                                "&:hover": {
                                  backgroundColor: "rgba(16, 185, 129, 0.05)"
                                }
                              }}
                            >
                              <ListItemIcon sx={{ minWidth: 36 }}>
                                <Checkbox
                                  edge="start"
                                  checked={isChecked}
                                  tabIndex={-1}
                                  disableRipple
                                  inputProps={{ "aria-labelledby": labelId }}
                                  sx={{
                                    color: "rgba(255, 255, 255, 0.3)",
                                    "&.Mui-checked": { color: "#10b981" }
                                  }}
                                />
                              </ListItemIcon>
                              <ListItemText
                                id={labelId}
                                primary={
                                  <Grid container alignItems="center" justifyContent="space-between">
                                    <Grid item xs={7}>
                                      <Typography 
                                        variant="body2" 
                                        className={isChecked ? "todo-item-checked" : "todo-item-unchecked"}
                                        sx={{ color: isChecked ? "#64748b" : "#cbd5e1" }}
                                      >
                                        {item.name}
                                      </Typography>
                                      {item.quantity && (
                                        <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                                          Qty: {item.quantity}
                                        </Typography>
                                      )}
                                    </Grid>
                                    <Grid item xs={5} sx={{ textAlign: "right" }}>
                                      <Typography variant="body2" sx={{ color: isChecked ? "#64748b" : "#94a3b8", fontWeight: 500 }}>
                                        ₹{item.estimatedCost.toFixed(2)}
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                }
                              />
                            </ListItemButton>
                          </ListItem>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </List>
            </Box>

            {checkedCount > 0 && (
              <Box sx={{ mt: 2, pt: 1, borderTop: "1px solid rgba(255, 255, 255, 0.05)", display: "flex", justifyContent: "flex-end" }}>
                <Button 
                  startIcon={<RestartAltIcon />} 
                  onClick={handleReset}
                  size="small"
                  sx={{ color: "#94a3b8", textTransform: "none", fontSize: "0.8rem" }}
                >
                  Reset Checklist
                </Button>
              </Box>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
