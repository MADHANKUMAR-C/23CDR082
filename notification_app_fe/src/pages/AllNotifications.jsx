import { Alert, CircularProgress, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import NotificationCard from "../components/NotificationCard.jsx";
import { getNotifications } from "../services/api.js";
import React from "react";
export default function AllNotifications() {
  const [type, setType] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getNotifications({ notification_type: type })
      .then((data) => setItems(data.notifications || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [type]);

  return (
    <Stack spacing={2}>
      <Typography variant="h4">All Notifications</Typography>
      <TextField
        select
        label="Filter by type"
        value={type}
        onChange={(event) => setType(event.target.value)}
        sx={{ maxWidth: 260 }}
      >
        <MenuItem value="">All</MenuItem>
        <MenuItem value="Event">Event</MenuItem>
        <MenuItem value="Result">Result</MenuItem>
        <MenuItem value="Placement">Placement</MenuItem>
      </TextField>
      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!loading &&
        items.map((item, index) => (
          <NotificationCard key={item.ID} notification={item} unread={index < 3} />
        ))}
    </Stack>
  );
}

