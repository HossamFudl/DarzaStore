// The only status moves the API allows. The admin sees buttons only for these.
export const ALLOWED_MOVES = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: [],
};

const LABELS = {
  PAID: "Mark as paid",
  SHIPPED: "Mark as shipped",
  CANCELLED: "Cancel order",
};

export const statusActionLabel = (status) => LABELS[status] || status;
