import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => {
  const state = {
    inputs: new Map<string, { type: unknown; value: unknown }>(),
    queries: [] as string[],
    configs: [] as Record<string, unknown>[],
    connectCalls: 0,
    failConnects: 0,
    recordset: [{ OrderId: "RKCRM00001", Id: 1450, Duplicate: false }] as unknown[] | undefined,
  };
  const type = (name: string) => (len?: unknown) => ({ name, len });
  class ConnectionPool {
    constructor(config: Record<string, unknown>) {
      state.configs.push(config);
    }
    on() {
      return this;
    }
    async connect() {
      state.connectCalls++;
      if (state.failConnects > 0) {
        state.failConnects--;
        throw new Error("Failed to connect");
      }
      return this;
    }
    request() {
      const req = {
        input(name: string, t: unknown, value: unknown) {
          state.inputs.set(name, { type: t, value });
          return req;
        },
        async query(text: string) {
          state.queries.push(text);
          return { recordset: state.recordset };
        },
      };
      return req;
    }
  }
  const sql = {
    ConnectionPool,
    MAX: "MAX",
    VarChar: type("VarChar"),
    NVarChar: type("NVarChar"),
    Int: { name: "Int" },
    Float: { name: "Float" },
  };
  return { state, sql };
});

vi.mock("mssql", () => ({ default: h.sql }));

import { DEDUPE_MINUTES, INSERT_ORDER_SQL, getPool, insertOrder, type CrmOrder } from "@/lib/db";

const ENV = { DB_SERVER: "10.0.0.1", DB_PORT: "1433", DB_NAME: "RishikulHerbs", DB_USER: "u", DB_PASSWORD: "p" };

const order: CrmOrder = {
  orderIdPrefix: "RKCRM",
  name: "राम कुमार",
  phone: "9876543210",
  address: "12, MG Road",
  city: "Indore",
  pincode: "452001",
  state: "MADHYA PRADESH",
  district: "INDORE",
  status: "Confirm Order",
  websiteSource: "rishikulherbs.shop",
  channelName: "rishikulherbs.shop",
  paymentStatus: "Pending",
  productName: "VigorKing Power Combo",
  quantity: 2,
  price: 1999,
  remark: "Website order",
};

beforeEach(() => {
  delete (globalThis as { mssqlPool?: unknown }).mssqlPool;
  Object.assign(h.state, {
    inputs: new Map(),
    queries: [],
    configs: [],
    connectCalls: 0,
    failConnects: 0,
    recordset: [{ OrderId: "RKCRM00001", Id: 1450, Duplicate: false }],
  });
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
});
afterEach(() => vi.unstubAllEnvs());

describe("INSERT_ORDER_SQL", () => {
  it("inserts one value per column", () => {
    const [, cols, vals] = INSERT_ORDER_SQL.match(/INSERT INTO dbo\.TblOrders\s*\(([^)]*)\)\s*VALUES\s*\(([^)]*)\)/)!;
    const colList = cols.split(",").map((s) => s.trim());
    const valList = vals.split(",").map((s) => s.trim());
    expect(colList).toHaveLength(17);
    expect(valList).toHaveLength(colList.length);
    expect(valList[colList.indexOf("OrderId")]).toBe("@OrderId");
    expect(valList[colList.indexOf("DateTime")]).toBe("@Now");
  });

  it("serialises ID generation with an app lock inside one transaction", () => {
    const sqlText = INSERT_ORDER_SQL;
    expect(sqlText).toContain("SET XACT_ABORT ON");
    expect(sqlText.indexOf("BEGIN TRANSACTION")).toBeLessThan(sqlText.indexOf("sp_getapplock"));
    expect(sqlText.indexOf("sp_getapplock")).toBeLessThan(sqlText.indexOf("MAX(TRY_CAST"));
    expect(sqlText).toContain("@LockOwner = 'Transaction'");
    expect(sqlText).toMatch(/IF @lock < 0 THROW/);
    expect(sqlText.match(/COMMIT TRANSACTION/g)).toHaveLength(2); // both branches commit
  });

  it("numbers orders as prefix + 5-digit running number from the highest existing one", () => {
    expect(INSERT_ORDER_SQL).toContain("@Prefix + FORMAT(@Next, '00000')");
    expect(INSERT_ORDER_SQL).not.toContain("FORMAT(@Next, '0000')");
    expect(INSERT_ORDER_SQL).toContain("OrderId LIKE @Prefix + '[0-9]%'");
  });

  it("only counts prefix + up to 9 digits, so a hand-typed huge ID cannot overflow the counter", () => {
    expect(INSERT_ORDER_SQL).toContain("SUBSTRING(OrderId, LEN(@Prefix) + 1, 100) NOT LIKE '%[^0-9]%'");
    expect(INSERT_ORDER_SQL).toContain("LEN(OrderId) <= LEN(@Prefix) + 9");
  });

  it("skips forward while the generated OrderId already exists, before inserting", () => {
    const loop = INSERT_ORDER_SQL.indexOf("WHILE EXISTS (SELECT 1 FROM dbo.TblOrders WHERE OrderId = @OrderId)");
    expect(loop).toBeGreaterThan(INSERT_ORDER_SQL.indexOf("DECLARE @OrderId"));
    expect(loop).toBeLessThan(INSERT_ORDER_SQL.indexOf("INSERT INTO dbo.TblOrders"));
    expect(INSERT_ORDER_SQL).toContain("SET @Next = @Next + 1;");
  });

  it("stores DateTime in IST and never updates or deletes", () => {
    expect(INSERT_ORDER_SQL).toContain("SWITCHOFFSET(SYSDATETIMEOFFSET(), '+05:30')");
    expect(INSERT_ORDER_SQL).not.toMatch(/\b(UPDATE|DELETE|DROP|TRUNCATE|ALTER)\b/i);
  });
});

describe("insertOrder", () => {
  it("binds every SQL parameter, with the right values", async () => {
    await insertOrder(order);
    const declared = new Set(["lock", "Now", "ExistingOrderId", "ExistingId", "Next", "OrderId", "NewId"]);
    const params = new Set([...INSERT_ORDER_SQL.matchAll(/@(\w+)/g)].map((m) => m[1]).filter((p) => !declared.has(p) && !/^(Resource|LockMode|LockOwner|LockTimeout)$/.test(p)));
    expect(new Set(h.state.inputs.keys())).toEqual(params);
    const v = (k: string) => h.state.inputs.get(k)!.value;
    expect(v("Prefix")).toBe("RKCRM");
    expect(v("DedupeMinutes")).toBe(DEDUPE_MINUTES);
    expect(v("Name")).toBe("राम कुमार");
    expect(v("Number")).toBe("9876543210");
    expect(v("Quantity")).toBe(2);
    expect(v("Price")).toBe(1999);
    expect(h.state.queries).toEqual([INSERT_ORDER_SQL]);
  });

  it("returns the order id the database assigned", async () => {
    await expect(insertOrder(order)).resolves.toEqual({ orderId: "RKCRM00001", id: 1450, duplicate: false });
  });

  it("reports a de-duplicated repeat", async () => {
    h.state.recordset = [{ OrderId: "RKCRM00004", Id: 1453, Duplicate: true }];
    await expect(insertOrder(order)).resolves.toEqual({ orderId: "RKCRM00004", id: 1453, duplicate: true });
  });

  it("throws if the database returns no order id", async () => {
    h.state.recordset = [];
    await expect(insertOrder(order)).rejects.toThrow("Insert returned no order ID");
    h.state.recordset = undefined;
    await expect(insertOrder(order)).rejects.toThrow("Insert returned no order ID");
  });

  it("uses Unicode (NVARCHAR) for customer-typed text so Hindi is kept", async () => {
    await insertOrder(order);
    for (const k of ["Name", "Address", "City", "Pincode"]) {
      expect(h.state.inputs.get(k)!.type).toMatchObject({ name: "NVarChar" });
    }
  });

  it("trims values to the column sizes and passes NULLs through", async () => {
    await insertOrder({
      ...order,
      websiteSource: "x".repeat(80),
      productName: "p".repeat(150),
      channelName: "c".repeat(200),
      state: "s".repeat(200),
      district: null,
      city: null,
      remark: null,
    });
    const v = (k: string) => h.state.inputs.get(k)!.value as string | null;
    expect(v("WebsiteSource")).toHaveLength(50);
    expect(v("ProductName")).toHaveLength(100);
    expect(v("ChannelName")).toHaveLength(150);
    expect(v("StateName")).toHaveLength(150);
    expect(v("DistrictName")).toBeNull();
    expect(v("City")).toBeNull();
    expect(v("Remark")).toBeNull();
  });
});

describe("getPool", () => {
  it("builds the config from env vars with encryption and slow-login timeouts", async () => {
    await getPool();
    expect(h.state.configs[0]).toMatchObject({
      server: "10.0.0.1",
      port: 1433,
      database: "RishikulHerbs",
      user: "u",
      password: "p",
      options: { encrypt: true, trustServerCertificate: true },
    });
    expect(h.state.configs[0].connectionTimeout as number).toBeGreaterThanOrEqual(60_000);
  });

  it("never passes an IP address as the TLS server name (Vercel's Node.js rejects it)", async () => {
    await getPool();
    const options = h.state.configs[0].options as Record<string, unknown>;
    expect(options.serverName).toBe("localhost");
  });

  it("keeps a DNS host name as its own TLS server name", async () => {
    vi.stubEnv("DB_SERVER", "db.example.com");
    await getPool();
    const options = h.state.configs[0].options as Record<string, unknown>;
    expect(options.serverName).toBeUndefined();
    expect(h.state.configs[0].server).toBe("db.example.com");
  });

  it("defaults the port to 1433", async () => {
    vi.stubEnv("DB_PORT", "");
    await getPool();
    expect(h.state.configs[0].port).toBe(1433);
  });

  it("reuses one connection across calls", async () => {
    await insertOrder(order);
    await insertOrder(order);
    await getPool();
    expect(h.state.connectCalls).toBe(1);
  });

  it("forgets a failed connection so the next call tries again", async () => {
    h.state.failConnects = 1;
    await expect(getPool()).rejects.toThrow("Failed to connect");
    await expect(getPool()).resolves.toBeDefined();
    expect(h.state.connectCalls).toBe(2);
  });

  it.each(["DB_SERVER", "DB_NAME", "DB_USER", "DB_PASSWORD"])("throws a clear error when %s is missing", (key) => {
    vi.stubEnv(key, "");
    expect(() => getPool()).toThrow(/Database env vars missing/);
  });
});
