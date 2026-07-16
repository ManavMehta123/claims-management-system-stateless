import React from "react";

export default function Badge({ status }) {
  const cls = `badge badge-${(status || "").toLowerCase()}`;
  return <span className={cls}>{status}</span>;
}
