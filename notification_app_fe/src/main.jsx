import { AppBar, Box, Button, Container, CssBaseline, Stack, Toolbar, Typography } from "@mui/material";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import AllNotifications from "./pages/AllNotifications.jsx";
import PriorityInbox from "./pages/PriorityInbox.jsx";
import React from "react";
function App() {
  const [page, setPage] = useState("all");

  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Campus Notifications
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button color="inherit" onClick={() => setPage("all")}>
              All
            </Button>
            <Button color="inherit" onClick={() => setPage("priority")}>
              Priority
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md">
        <Box sx={{ py: 4 }}>{page === "all" ? <AllNotifications /> : <PriorityInbox />}</Box>
      </Container>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);

