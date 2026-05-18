import { Alert, CircularProgress, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import NotificationCard from "../components/NotificationCard.jsx";
import { getPriorityNotifications } from "../services/api.js";
import React from "react";
export default function PriorityInbox() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPriorityNotifications(10)
      .then((data) => setItems(data.notifications || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Priority Inbox</Typography>
      <Typography color="text.secondary">
        Placement first, then Result, then Event — newest within each priority band.
      </Typography>
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading &&
        items.map((item) => <NotificationCard key={item.ID} notification={item} unread />)}
    </Stack>
  );
}

