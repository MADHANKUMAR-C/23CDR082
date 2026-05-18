const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1
};

export function rankNotifications(notifications, limit = 10) {
  return [...notifications]
    .sort((a, b) => {
      const typeDelta = (TYPE_WEIGHT[b.Type] || 0) - (TYPE_WEIGHT[a.Type] || 0);
      if (typeDelta !== 0) return typeDelta;
      return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
    })
    .slice(0, limit);
}

