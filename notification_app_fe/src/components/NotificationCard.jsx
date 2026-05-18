import { Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import React from "react";
const colorByType = {
  Placement: "success",
  Result: "primary",
  Event: "warning"
};

export default function NotificationCard({ notification, unread }) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderLeft: unread ? "5px solid" : "1px solid",
        borderLeftColor: unread ? "primary.main" : "divider",
        bgcolor: unread ? "rgba(25,118,210,0.05)" : "background.paper"
      }}
    >
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Chip size="small" label={notification.Type} color={colorByType[notification.Type] || "default"} />
          <Typography variant="caption" color="text.secondary">
            {new Date(notification.Timestamp).toLocaleString()}
          </Typography>
        </Stack>
        <Typography sx={{ mt: 1 }} variant="body1">
          {notification.Message}
        </Typography>
      </CardContent>
    </Card>
  );
}

