export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE departments (
  dept_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE employees (
  emp_id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  dept_id INTEGER NOT NULL REFERENCES departments(dept_id),
  manager_id INTEGER REFERENCES employees(emp_id),
  hire_date TEXT NOT NULL,
  salary_cents INTEGER NOT NULL
);

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  signup_date TEXT NOT NULL
);

CREATE TABLE suppliers (
  supplier_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL
);

CREATE TABLE categories (
  category_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(category_id),
  supplier_id INTEGER NOT NULL REFERENCES suppliers(supplier_id),
  price_cents INTEGER NOT NULL,
  discontinued INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  employee_id INTEGER NOT NULL REFERENCES employees(emp_id),
  order_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('NEW','PAID','SHIPPED','DELIVERED','CANCELLED'))
);

CREATE TABLE order_items (
  order_item_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(order_id),
  product_id INTEGER NOT NULL REFERENCES products(product_id),
  quantity INTEGER NOT NULL,
  unit_price_cents INTEGER NOT NULL
);

CREATE TABLE shipments (
  shipment_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL UNIQUE REFERENCES orders(order_id),
  carrier TEXT NOT NULL,
  shipped_date TEXT NOT NULL,
  delivered_date TEXT
);

CREATE TABLE reviews (
  review_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  product_id INTEGER NOT NULL REFERENCES products(product_id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_date TEXT NOT NULL
);

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_employee_id ON orders(employee_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_supplier_id ON products(supplier_id);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_customer_id ON reviews(customer_id);
`.trim();

export const DB_NAME = "ShopLite";

export const DB_DIAGRAM = Object.freeze([
  {
    table: "departments",
    columns: [
      { name: "dept_id", type: "INTEGER", pk: true },
      { name: "name", type: "TEXT", unique: true },
    ],
  },
  {
    table: "employees",
    columns: [
      { name: "emp_id", type: "INTEGER", pk: true },
      { name: "first_name", type: "TEXT" },
      { name: "last_name", type: "TEXT" },
      { name: "dept_id", type: "INTEGER", fk: "departments.dept_id" },
      { name: "manager_id", type: "INTEGER", fk: "employees.emp_id" },
      { name: "hire_date", type: "TEXT" },
      { name: "salary_cents", type: "INTEGER" },
    ],
  },
  {
    table: "customers",
    columns: [
      { name: "customer_id", type: "INTEGER", pk: true },
      { name: "first_name", type: "TEXT" },
      { name: "last_name", type: "TEXT" },
      { name: "city", type: "TEXT" },
      { name: "state", type: "TEXT" },
      { name: "signup_date", type: "TEXT" },
    ],
  },
  {
    table: "suppliers",
    columns: [
      { name: "supplier_id", type: "INTEGER", pk: true },
      { name: "name", type: "TEXT" },
      { name: "country", type: "TEXT" },
    ],
  },
  {
    table: "categories",
    columns: [
      { name: "category_id", type: "INTEGER", pk: true },
      { name: "name", type: "TEXT", unique: true },
    ],
  },
  {
    table: "products",
    columns: [
      { name: "product_id", type: "INTEGER", pk: true },
      { name: "name", type: "TEXT" },
      { name: "category_id", type: "INTEGER", fk: "categories.category_id" },
      { name: "supplier_id", type: "INTEGER", fk: "suppliers.supplier_id" },
      { name: "price_cents", type: "INTEGER" },
      { name: "discontinued", type: "INTEGER" },
    ],
  },
  {
    table: "orders",
    columns: [
      { name: "order_id", type: "INTEGER", pk: true },
      { name: "customer_id", type: "INTEGER", fk: "customers.customer_id" },
      { name: "employee_id", type: "INTEGER", fk: "employees.emp_id" },
      { name: "order_date", type: "TEXT" },
      { name: "status", type: "TEXT" },
    ],
  },
  {
    table: "order_items",
    columns: [
      { name: "order_item_id", type: "INTEGER", pk: true },
      { name: "order_id", type: "INTEGER", fk: "orders.order_id" },
      { name: "product_id", type: "INTEGER", fk: "products.product_id" },
      { name: "quantity", type: "INTEGER" },
      { name: "unit_price_cents", type: "INTEGER" },
    ],
  },
  {
    table: "shipments",
    columns: [
      { name: "shipment_id", type: "INTEGER", pk: true },
      { name: "order_id", type: "INTEGER", fk: "orders.order_id", unique: true },
      { name: "carrier", type: "TEXT" },
      { name: "shipped_date", type: "TEXT" },
      { name: "delivered_date", type: "TEXT" },
    ],
  },
  {
    table: "reviews",
    columns: [
      { name: "review_id", type: "INTEGER", pk: true },
      { name: "customer_id", type: "INTEGER", fk: "customers.customer_id" },
      { name: "product_id", type: "INTEGER", fk: "products.product_id" },
      { name: "rating", type: "INTEGER" },
      { name: "review_date", type: "TEXT" },
    ],
  },
]);

export const DB_RELATIONSHIPS = Object.freeze([
  { fromTable: "employees", fromColumn: "dept_id", toTable: "departments", toColumn: "dept_id" },
  { fromTable: "employees", fromColumn: "manager_id", toTable: "employees", toColumn: "emp_id" },
  { fromTable: "products", fromColumn: "category_id", toTable: "categories", toColumn: "category_id" },
  { fromTable: "products", fromColumn: "supplier_id", toTable: "suppliers", toColumn: "supplier_id" },
  { fromTable: "orders", fromColumn: "customer_id", toTable: "customers", toColumn: "customer_id" },
  { fromTable: "orders", fromColumn: "employee_id", toTable: "employees", toColumn: "emp_id" },
  { fromTable: "order_items", fromColumn: "order_id", toTable: "orders", toColumn: "order_id" },
  { fromTable: "order_items", fromColumn: "product_id", toTable: "products", toColumn: "product_id" },
  { fromTable: "shipments", fromColumn: "order_id", toTable: "orders", toColumn: "order_id" },
  { fromTable: "reviews", fromColumn: "customer_id", toTable: "customers", toColumn: "customer_id" },
  { fromTable: "reviews", fromColumn: "product_id", toTable: "products", toColumn: "product_id" },
]);

const DEPARTMENTS = [
  { dept_id: 1, name: "Sales" },
  { dept_id: 2, name: "Support" },
  { dept_id: 3, name: "Engineering" },
  { dept_id: 4, name: "Finance" },
];

const EMPLOYEES = [
  { emp_id: 1, first_name: "Ava", last_name: "Patel", dept_id: 1, manager_id: null, hire_date: "2022-02-10", salary_cents: 9500000 },
  { emp_id: 2, first_name: "Liam", last_name: "Chen", dept_id: 1, manager_id: 1, hire_date: "2023-06-01", salary_cents: 7200000 },
  { emp_id: 3, first_name: "Mia", last_name: "Rivera", dept_id: 2, manager_id: null, hire_date: "2021-11-05", salary_cents: 8800000 },
  { emp_id: 4, first_name: "Noah", last_name: "Kim", dept_id: 2, manager_id: 3, hire_date: "2023-01-15", salary_cents: 6500000 },
  { emp_id: 5, first_name: "Emma", last_name: "Singh", dept_id: 3, manager_id: null, hire_date: "2020-08-20", salary_cents: 12500000 },
  { emp_id: 6, first_name: "Oliver", last_name: "Brown", dept_id: 3, manager_id: 5, hire_date: "2022-09-12", salary_cents: 9800000 },
  { emp_id: 7, first_name: "Sophia", last_name: "Davis", dept_id: 3, manager_id: 5, hire_date: "2024-03-18", salary_cents: 9000000 },
  { emp_id: 8, first_name: "Ethan", last_name: "Wilson", dept_id: 4, manager_id: null, hire_date: "2021-04-25", salary_cents: 10500000 },
  { emp_id: 9, first_name: "Isabella", last_name: "Martinez", dept_id: 4, manager_id: 8, hire_date: "2024-07-01", salary_cents: 7000000 },
  { emp_id: 10, first_name: "Lucas", last_name: "Johnson", dept_id: 1, manager_id: 1, hire_date: "2024-01-08", salary_cents: 6100000 },
];

const CUSTOMERS = [
  { customer_id: 1, first_name: "John", last_name: "Smith", city: "Austin", state: "TX", signup_date: "2024-01-05" },
  { customer_id: 2, first_name: "Emily", last_name: "Johnson", city: "Seattle", state: "WA", signup_date: "2024-01-12" },
  { customer_id: 3, first_name: "Michael", last_name: "Lee", city: "Boston", state: "MA", signup_date: "2024-02-03" },
  { customer_id: 4, first_name: "Sarah", last_name: "Brown", city: "Denver", state: "CO", signup_date: "2024-02-28" },
  { customer_id: 5, first_name: "David", last_name: "Garcia", city: "Miami", state: "FL", signup_date: "2024-03-10" },
  { customer_id: 6, first_name: "Priya", last_name: "Kumar", city: "San Jose", state: "CA", signup_date: "2024-03-18" },
  { customer_id: 7, first_name: "Daniel", last_name: "Harris", city: "Chicago", state: "IL", signup_date: "2024-04-02" },
  { customer_id: 8, first_name: "Olivia", last_name: "Martin", city: "Portland", state: "OR", signup_date: "2024-04-14" },
  { customer_id: 9, first_name: "James", last_name: "Clark", city: "Phoenix", state: "AZ", signup_date: "2024-05-01" },
  { customer_id: 10, first_name: "Sophia", last_name: "Lewis", city: "New York", state: "NY", signup_date: "2024-05-22" },
  { customer_id: 11, first_name: "Arjun", last_name: "Mehta", city: "Dallas", state: "TX", signup_date: "2024-06-03" },
  { customer_id: 12, first_name: "Isabella", last_name: "Walker", city: "San Diego", state: "CA", signup_date: "2024-06-19" },
  { customer_id: 13, first_name: "Ethan", last_name: "Hall", city: "Atlanta", state: "GA", signup_date: "2024-07-02" },
  { customer_id: 14, first_name: "Mason", last_name: "Allen", city: "Las Vegas", state: "NV", signup_date: "2024-07-16" },
  { customer_id: 15, first_name: "Ava", last_name: "Young", city: "Nashville", state: "TN", signup_date: "2024-08-04" },
  { customer_id: 16, first_name: "Chloe", last_name: "King", city: "Minneapolis", state: "MN", signup_date: "2024-08-21" },
  { customer_id: 17, first_name: "Benjamin", last_name: "Wright", city: "Philadelphia", state: "PA", signup_date: "2024-09-09" },
  { customer_id: 18, first_name: "Amelia", last_name: "Scott", city: "Charlotte", state: "NC", signup_date: "2024-10-01" },
];

const SUPPLIERS = [
  { supplier_id: 1, name: "Acme Supply", country: "USA" },
  { supplier_id: 2, name: "Northwind Traders", country: "USA" },
  { supplier_id: 3, name: "Contoso Parts", country: "Canada" },
  { supplier_id: 4, name: "Globex Manufacturing", country: "Germany" },
  { supplier_id: 5, name: "Initech Components", country: "India" },
];

const CATEGORIES = [
  { category_id: 1, name: "Electronics" },
  { category_id: 2, name: "Office" },
  { category_id: 3, name: "Kitchen" },
  { category_id: 4, name: "Outdoors" },
  { category_id: 5, name: "Books" },
];

const PRODUCTS = [
  { product_id: 1, name: "Wireless Mouse", category_id: 1, supplier_id: 2, price_cents: 1999, discontinued: 0 },
  { product_id: 2, name: "Mechanical Keyboard", category_id: 1, supplier_id: 2, price_cents: 7499, discontinued: 0 },
  { product_id: 3, name: "USB-C Cable", category_id: 1, supplier_id: 1, price_cents: 999, discontinued: 0 },
  { product_id: 4, name: "27in Monitor", category_id: 1, supplier_id: 4, price_cents: 18999, discontinued: 0 },
  { product_id: 5, name: "Notebook", category_id: 2, supplier_id: 1, price_cents: 499, discontinued: 0 },
  { product_id: 6, name: "Ballpoint Pens (10 pack)", category_id: 2, supplier_id: 1, price_cents: 299, discontinued: 0 },
  { product_id: 7, name: "Stapler", category_id: 2, supplier_id: 3, price_cents: 1299, discontinued: 0 },
  { product_id: 8, name: "Coffee Mug", category_id: 3, supplier_id: 5, price_cents: 899, discontinued: 0 },
  { product_id: 9, name: "Chef Knife", category_id: 3, supplier_id: 4, price_cents: 2599, discontinued: 0 },
  { product_id: 10, name: "Cutting Board", category_id: 3, supplier_id: 5, price_cents: 1499, discontinued: 0 },
  { product_id: 11, name: "Camping Lantern", category_id: 4, supplier_id: 4, price_cents: 3499, discontinued: 0 },
  { product_id: 12, name: "Hiking Backpack", category_id: 4, supplier_id: 4, price_cents: 6499, discontinued: 0 },
  { product_id: 13, name: "Water Bottle", category_id: 4, supplier_id: 1, price_cents: 1299, discontinued: 0 },
  { product_id: 14, name: "SQL for Beginners", category_id: 5, supplier_id: 3, price_cents: 1599, discontinued: 0 },
  { product_id: 15, name: "Advanced SQL Patterns", category_id: 5, supplier_id: 3, price_cents: 2499, discontinued: 0 },
  { product_id: 16, name: "Data Modeling Essentials", category_id: 5, supplier_id: 3, price_cents: 2199, discontinued: 1 },
];

const ORDERS = [
  { order_id: 1, customer_id: 1, employee_id: 2, order_date: "2024-05-03", status: "PAID" },
  { order_id: 2, customer_id: 2, employee_id: 10, order_date: "2024-05-05", status: "CANCELLED" },
  { order_id: 3, customer_id: 3, employee_id: 2, order_date: "2024-05-10", status: "DELIVERED" },
  { order_id: 4, customer_id: 4, employee_id: 10, order_date: "2024-06-02", status: "PAID" },
  { order_id: 5, customer_id: 5, employee_id: 2, order_date: "2024-06-08", status: "SHIPPED" },
  { order_id: 6, customer_id: 6, employee_id: 10, order_date: "2024-06-21", status: "NEW" },
  { order_id: 7, customer_id: 7, employee_id: 2, order_date: "2024-07-03", status: "DELIVERED" },
  { order_id: 8, customer_id: 8, employee_id: 10, order_date: "2024-07-11", status: "PAID" },
  { order_id: 9, customer_id: 9, employee_id: 2, order_date: "2024-07-29", status: "PAID" },
  { order_id: 10, customer_id: 10, employee_id: 10, order_date: "2024-08-15", status: "DELIVERED" },
  { order_id: 11, customer_id: 11, employee_id: 2, order_date: "2024-09-05", status: "SHIPPED" },
  { order_id: 12, customer_id: 12, employee_id: 10, order_date: "2024-09-18", status: "PAID" },
  { order_id: 13, customer_id: 13, employee_id: 2, order_date: "2024-10-07", status: "DELIVERED" },
  { order_id: 14, customer_id: 14, employee_id: 10, order_date: "2024-10-20", status: "NEW" },
];

const ORDER_ITEMS = [
  { order_item_id: 1, order_id: 1, product_id: 1, quantity: 1, unit_price_cents: 1999 },
  { order_item_id: 2, order_id: 1, product_id: 5, quantity: 2, unit_price_cents: 499 },
  { order_item_id: 3, order_id: 2, product_id: 2, quantity: 1, unit_price_cents: 7499 },
  { order_item_id: 4, order_id: 3, product_id: 4, quantity: 1, unit_price_cents: 18999 },
  { order_item_id: 5, order_id: 3, product_id: 3, quantity: 3, unit_price_cents: 999 },
  { order_item_id: 6, order_id: 4, product_id: 6, quantity: 4, unit_price_cents: 299 },
  { order_item_id: 7, order_id: 4, product_id: 7, quantity: 1, unit_price_cents: 1299 },
  { order_item_id: 8, order_id: 5, product_id: 12, quantity: 1, unit_price_cents: 6499 },
  { order_item_id: 9, order_id: 6, product_id: 8, quantity: 2, unit_price_cents: 899 },
  { order_item_id: 10, order_id: 7, product_id: 14, quantity: 1, unit_price_cents: 1599 },
  { order_item_id: 11, order_id: 7, product_id: 15, quantity: 1, unit_price_cents: 2499 },
  { order_item_id: 12, order_id: 8, product_id: 11, quantity: 1, unit_price_cents: 3499 },
  { order_item_id: 13, order_id: 9, product_id: 9, quantity: 1, unit_price_cents: 2599 },
  { order_item_id: 14, order_id: 9, product_id: 10, quantity: 1, unit_price_cents: 1499 },
  { order_item_id: 15, order_id: 10, product_id: 13, quantity: 2, unit_price_cents: 1299 },
  { order_item_id: 16, order_id: 11, product_id: 1, quantity: 2, unit_price_cents: 1999 },
  { order_item_id: 17, order_id: 11, product_id: 2, quantity: 1, unit_price_cents: 7499 },
  { order_item_id: 18, order_id: 12, product_id: 5, quantity: 5, unit_price_cents: 499 },
  { order_item_id: 19, order_id: 13, product_id: 3, quantity: 4, unit_price_cents: 999 },
  { order_item_id: 20, order_id: 14, product_id: 6, quantity: 10, unit_price_cents: 299 },
];

const SHIPMENTS = [
  { shipment_id: 1, order_id: 3, carrier: "UPS", shipped_date: "2024-05-11", delivered_date: "2024-05-14" },
  { shipment_id: 2, order_id: 5, carrier: "FedEx", shipped_date: "2024-06-09", delivered_date: null },
  { shipment_id: 3, order_id: 7, carrier: "USPS", shipped_date: "2024-07-04", delivered_date: "2024-07-08" },
  { shipment_id: 4, order_id: 11, carrier: "DHL", shipped_date: "2024-09-06", delivered_date: null },
];

const REVIEWS = [
  { review_id: 1, customer_id: 1, product_id: 1, rating: 5, review_date: "2024-05-20" },
  { review_id: 2, customer_id: 3, product_id: 4, rating: 4, review_date: "2024-05-22" },
  { review_id: 3, customer_id: 7, product_id: 14, rating: 5, review_date: "2024-07-20" },
  { review_id: 4, customer_id: 10, product_id: 13, rating: 3, review_date: "2024-08-30" },
];

function insertMany(db, table, columns, rows) {
  const placeholders = columns.map(() => "?").join(", ");
  const stmt = db.prepare(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders});`);
  try {
    for (const row of rows) {
      const params = columns.map((c) => row[c]);
      stmt.run(params);
    }
  } finally {
    stmt.free();
  }
}

export function seedDatabase(db) {
  insertMany(db, "departments", ["dept_id", "name"], DEPARTMENTS);
  insertMany(
    db,
    "employees",
    ["emp_id", "first_name", "last_name", "dept_id", "manager_id", "hire_date", "salary_cents"],
    EMPLOYEES,
  );
  insertMany(db, "customers", ["customer_id", "first_name", "last_name", "city", "state", "signup_date"], CUSTOMERS);
  insertMany(db, "suppliers", ["supplier_id", "name", "country"], SUPPLIERS);
  insertMany(db, "categories", ["category_id", "name"], CATEGORIES);
  insertMany(
    db,
    "products",
    ["product_id", "name", "category_id", "supplier_id", "price_cents", "discontinued"],
    PRODUCTS,
  );
  insertMany(db, "orders", ["order_id", "customer_id", "employee_id", "order_date", "status"], ORDERS);
  insertMany(
    db,
    "order_items",
    ["order_item_id", "order_id", "product_id", "quantity", "unit_price_cents"],
    ORDER_ITEMS,
  );
  insertMany(db, "shipments", ["shipment_id", "order_id", "carrier", "shipped_date", "delivered_date"], SHIPMENTS);
  insertMany(db, "reviews", ["review_id", "customer_id", "product_id", "rating", "review_date"], REVIEWS);
}

export function createSeededDatabase(SQL) {
  const db = new SQL.Database();
  db.run(SCHEMA_SQL);
  seedDatabase(db);
  return db;
}

export const TOTAL_DUMMY_ROWS = Object.freeze({
  departments: DEPARTMENTS.length,
  employees: EMPLOYEES.length,
  customers: CUSTOMERS.length,
  suppliers: SUPPLIERS.length,
  categories: CATEGORIES.length,
  products: PRODUCTS.length,
  orders: ORDERS.length,
  order_items: ORDER_ITEMS.length,
  shipments: SHIPMENTS.length,
  reviews: REVIEWS.length,
  total:
    DEPARTMENTS.length +
    EMPLOYEES.length +
    CUSTOMERS.length +
    SUPPLIERS.length +
    CATEGORIES.length +
    PRODUCTS.length +
    ORDERS.length +
    ORDER_ITEMS.length +
    SHIPMENTS.length +
    REVIEWS.length,
});
