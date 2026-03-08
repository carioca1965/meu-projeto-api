-- Orders table (Order is reserved in SQL; quoted identifier used)
CREATE TABLE IF NOT EXISTS "Order" (
  "orderId"    VARCHAR(255) PRIMARY KEY,
  "value"      NUMERIC(18, 2) NOT NULL,
  "creationDate" TIMESTAMPTZ NOT NULL
);

-- Items table: one row per item, linked to Order by orderId
CREATE TABLE IF NOT EXISTS "Items" (
  "orderId"    VARCHAR(255) NOT NULL REFERENCES "Order"("orderId") ON DELETE CASCADE,
  "productId"  INTEGER NOT NULL,
  "quantity"   INTEGER NOT NULL,
  "price"      NUMERIC(18, 2) NOT NULL,
  PRIMARY KEY ("orderId", "productId")
);

CREATE INDEX IF NOT EXISTS idx_items_order_id ON "Items"("orderId");
