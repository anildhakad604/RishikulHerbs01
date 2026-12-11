import { isIP } from "node:net";
import sql from "mssql";

/**
 * SQL Server connection for the RishikulHerbs CRM database.
 * Both websites (rishikulherbs.shop and rishikulherbs.in) write orders
 * to the same dbo.TblOrders table through an identical copy of this file.
 *
 * Credentials come from env vars (DB_SERVER, DB_PORT, DB_NAME, DB_USER,
 * DB_PASSWORD): .env.local locally, Vercel → Environment Variables in production.
 *
 * Logins to this server are slow (5 s to over 45 s), so one pool is kept per
 * server instance and reused across requests instead of reconnecting.
 */
const globalForDb = globalThis as unknown as { mssqlPool?: Promise<sql.ConnectionPool> };

function dbConfig(): sql.config {
  const { DB_SERVER, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  if (!DB_SERVER || !DB_NAME || !DB_USER || !DB_PASSWORD) {
    throw new Error("Database env vars missing (DB_SERVER, DB_NAME, DB_USER, DB_PASSWORD)");
  }
  return {
    server: DB_SERVER,
    port: DB_PORT ? Number(DB_PORT) : 1433,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    options: {
      encrypt: true,
      trustServerCertificate: true,
      // The driver uses the server address as the TLS server name, and current Node.js (on Vercel)
      // refuses an IP address there. The certificate is not checked (trustServerCertificate), so any
      // host name works; a DNS name in DB_SERVER is used as-is.
      ...(isIP(DB_SERVER) ? { serverName: "localhost" } : {}),
    },
    connectionTimeout: 70_000,
    requestTimeout: 30_000,
    pool: { max: 3, min: 0, idleTimeoutMillis: 60_000, acquireTimeoutMillis: 75_000, createTimeoutMillis: 75_000 },
  };
}

export function getPool(): Promise<sql.ConnectionPool> {
  if (!globalForDb.mssqlPool) {
    const pool = new sql.ConnectionPool(dbConfig());
    pool.on("error", (err) => console.error("[db] pool error:", err));
    globalForDb.mssqlPool = pool.connect().catch((err) => {
      globalForDb.mssqlPool = undefined; // let the next call try a fresh connection
      throw err;
    });
  }
  return globalForDb.mssqlPool;
}

export type CrmOrder = {
  /** Order IDs are this prefix + a running number shared by both sites, e.g. RKCRM00001. */
  orderIdPrefix: string;
  name: string;
  phone: string;
  address: string;
  city: string | null;
  pincode: string;
  state: string | null;
  district: string | null;
  status: string;
  websiteSource: string;
  channelName: string;
  paymentStatus: string;
  productName: string;
  quantity: number;
  price: number;
  remark: string | null;
};

export type SavedOrder = {
  orderId: string;
  id: number;
  /** True when the same phone already ordered in the last DEDUPE_MINUTES: no new row was added. */
  duplicate: boolean;
};

/** A repeat order from the same phone within this window returns the first order instead of a new row. */
export const DEDUPE_MINUTES = 10;

/**
 * One transaction: an app lock serialises ID generation across both sites (it does not
 * lock CRM rows), the next number is MAX(existing prefix numbers) + 1, padded to 5 digits
 * (RKCRM00001 … RKCRM99999, then RKCRM100000), and skipped forward while that exact OrderId
 * already exists in the table. DateTime is stored in IST like the CRM's own rows.
 */
export const INSERT_ORDER_SQL = `
SET NOCOUNT ON;
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @lock int;
EXEC @lock = sp_getapplock @Resource = N'TblOrders.OrderId.Website', @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 15000;
IF @lock < 0 THROW 50001, 'Timed out waiting for the order ID lock', 1;

DECLARE @Now datetime = CAST(SWITCHOFFSET(SYSDATETIMEOFFSET(), '+05:30') AS datetime);
DECLARE @ExistingOrderId varchar(100), @ExistingId int;
SELECT TOP 1 @ExistingOrderId = OrderId, @ExistingId = Id
FROM dbo.TblOrders
WHERE Number = @Number AND OrderId LIKE @Prefix + '[0-9]%' AND DateTime >= DATEADD(MINUTE, -@DedupeMinutes, @Now)
ORDER BY Id DESC;

IF @ExistingOrderId IS NOT NULL
BEGIN
  COMMIT TRANSACTION;
  SELECT @ExistingOrderId AS OrderId, @ExistingId AS Id, CAST(1 AS bit) AS Duplicate;
END
ELSE
BEGIN
  DECLARE @Next int = 1 + ISNULL((
    SELECT MAX(TRY_CAST(SUBSTRING(OrderId, LEN(@Prefix) + 1, 20) AS int))
    FROM dbo.TblOrders
    WHERE OrderId LIKE @Prefix + '[0-9]%'
      -- Only prefix + up to 9 digits counts: a hand-typed RKCRM2147483647 would otherwise overflow
      -- @Next and stop every website order. Longer IDs are still avoided by the EXISTS loop below.
      AND SUBSTRING(OrderId, LEN(@Prefix) + 1, 100) NOT LIKE '%[^0-9]%'
      AND LEN(OrderId) <= LEN(@Prefix) + 9), 0);
  DECLARE @OrderId varchar(100) = @Prefix + FORMAT(@Next, '00000');
  -- Never reuse an ID: if this exact OrderId is already in the table, step to the next number.
  WHILE EXISTS (SELECT 1 FROM dbo.TblOrders WHERE OrderId = @OrderId)
  BEGIN
    SET @Next = @Next + 1;
    SET @OrderId = @Prefix + FORMAT(@Next, '00000');
  END

  INSERT INTO dbo.TblOrders
    (OrderId, DateTime, Name, Number, Address, City, Pincode, Status, WebsiteSource,
     PaymentStatus, Remark, ProductName, Quantity, Price, DistrictName, StateName, ChannelName)
  VALUES
    (@OrderId, @Now, @Name, @Number, @Address, @City, @Pincode, @Status, @WebsiteSource,
     @PaymentStatus, @Remark, @ProductName, @Quantity, @Price, @DistrictName, @StateName, @ChannelName);

  DECLARE @NewId int = CAST(SCOPE_IDENTITY() AS int);
  COMMIT TRANSACTION;
  SELECT @OrderId AS OrderId, @NewId AS Id, CAST(0 AS bit) AS Duplicate;
END`;

/** Inserts one website order into dbo.TblOrders and returns its new RKCRM##### order ID. */
export async function insertOrder(o: CrmOrder): Promise<SavedOrder> {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("Prefix", sql.VarChar(20), o.orderIdPrefix)
    .input("DedupeMinutes", sql.Int, DEDUPE_MINUTES)
    .input("Name", sql.NVarChar(sql.MAX), o.name)
    .input("Number", sql.VarChar(50), o.phone)
    .input("Address", sql.NVarChar(sql.MAX), o.address)
    .input("City", sql.NVarChar(sql.MAX), o.city)
    .input("Pincode", sql.NVarChar(sql.MAX), o.pincode)
    .input("Status", sql.VarChar(50), o.status)
    .input("WebsiteSource", sql.VarChar(50), o.websiteSource.slice(0, 50))
    .input("PaymentStatus", sql.VarChar(100), o.paymentStatus)
    .input("Remark", sql.VarChar(sql.MAX), o.remark)
    .input("ProductName", sql.VarChar(100), o.productName.slice(0, 100))
    .input("Quantity", sql.Int, o.quantity)
    .input("Price", sql.Float, o.price)
    .input("DistrictName", sql.NVarChar(150), o.district?.slice(0, 150) ?? null)
    .input("StateName", sql.NVarChar(150), o.state?.slice(0, 150) ?? null)
    .input("ChannelName", sql.NVarChar(150), o.channelName.slice(0, 150))
    .query<{ OrderId: string; Id: number; Duplicate: boolean }>(INSERT_ORDER_SQL);
  const row = result.recordset?.[0];
  if (!row?.OrderId) throw new Error("Insert returned no order ID");
  return { orderId: row.OrderId, id: row.Id, duplicate: Boolean(row.Duplicate) };
}
