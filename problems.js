function sqlString(value) {
  return `'${String(value).replaceAll("'", "''")}'`;
}

function makeProblem({ id, difficulty, title, prompt, hint, solutionSql, starterSql, requiresJoin }) {
  const requireJoin = requiresJoin ?? difficulty !== "easy";
  if (requireJoin && !/\bjoin\b/i.test(solutionSql)) {
    throw new Error(`Problem ${id} solution must contain JOIN`);
  }
  return Object.freeze({
    id,
    difficulty,
    title,
    prompt,
    hint,
    starterSql: starterSql ?? "",
    solutionSql: solutionSql.trim(),
    requiresJoin: requireJoin,
  });
}

function pad3(n) {
  return String(n).padStart(3, "0");
}

export function generateProblems() {
  /** @type {Array<{id:string,difficulty:'easy'|'medium'|'hard',title:string,prompt:string,hint:string,solutionSql:string,starterSql?:string}>} */
  const problems = [];

  // -----------------
  // Easy (40)
  // -----------------
  const easyProblems = [
    {
      title: "Show all customers",
      prompt: "Show all customers.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM customers;",
      solutionSql: "SELECT *\nFROM customers\nORDER BY customer_id;",
    },
    {
      title: "List all products",
      prompt: "List all products.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM products;",
      solutionSql: "SELECT *\nFROM products\nORDER BY product_id;",
    },
    {
      title: "Display all orders",
      prompt: "Display all orders.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM orders;",
      solutionSql: "SELECT *\nFROM orders\nORDER BY order_id;",
    },
    {
      title: "Show all employees",
      prompt: "Show all employees.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM employees;",
      solutionSql: "SELECT *\nFROM employees\nORDER BY emp_id;",
    },
    {
      title: "List all departments",
      prompt: "List all departments.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM departments;",
      solutionSql: "SELECT *\nFROM departments\nORDER BY dept_id;",
    },
    {
      title: "Show customer first and last names",
      prompt: "Show customer first and last names.",
      hint: "SELECT, FROM",
      starterSql: "SELECT first_name, last_name\nFROM customers;",
      solutionSql: "SELECT first_name, last_name\nFROM customers\nORDER BY customer_id;",
    },
    {
      title: "Display product names and prices",
      prompt: "Display product names and prices.",
      hint: "SELECT, FROM",
      starterSql: "SELECT name, price_cents\nFROM products;",
      solutionSql: "SELECT name, price_cents\nFROM products\nORDER BY product_id;",
    },
    {
      title: "Show suppliers and their countries",
      prompt: "Show all suppliers and their countries.",
      hint: "SELECT, FROM",
      starterSql: "SELECT name, country\nFROM suppliers;",
      solutionSql: "SELECT name, country\nFROM suppliers\nORDER BY supplier_id;",
    },
    {
      title: "List all categories",
      prompt: "List all categories.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM categories;",
      solutionSql: "SELECT *\nFROM categories\nORDER BY category_id;",
    },
    {
      title: "Show orders with status NEW",
      prompt: "Show orders with status NEW.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM orders\nWHERE status = 'NEW';",
      solutionSql: "SELECT *\nFROM orders\nWHERE status = 'NEW'\nORDER BY order_id;",
    },
    {
      title: "Show orders with status DELIVERED",
      prompt: "Show orders with status DELIVERED.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM orders\nWHERE status = 'DELIVERED';",
      solutionSql: "SELECT *\nFROM orders\nWHERE status = 'DELIVERED'\nORDER BY order_id;",
    },
    {
      title: "Employees hired after 2022-01-01",
      prompt: "Display employees hired after 2022-01-01.",
      hint: "WHERE, >",
      starterSql: "SELECT *\nFROM employees\nWHERE hire_date > '2022-01-01';",
      solutionSql: "SELECT *\nFROM employees\nWHERE hire_date > '2022-01-01'\nORDER BY emp_id;",
    },
    {
      title: "Customers from a specific city (Austin)",
      prompt: "Show customers from a specific city (Austin).",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM customers\nWHERE city = 'Austin';",
      solutionSql: `SELECT *\nFROM customers\nWHERE city = ${sqlString("Austin")}\nORDER BY customer_id;`,
    },
    {
      title: "List discontinued products",
      prompt: "List discontinued products.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM products\nWHERE discontinued = 1;",
      solutionSql: "SELECT *\nFROM products\nWHERE discontinued = 1\nORDER BY product_id;",
    },
    {
      title: "List non-discontinued products",
      prompt: "Show all non-discontinued products.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM products\nWHERE discontinued = 0;",
      solutionSql: "SELECT *\nFROM products\nWHERE discontinued = 0\nORDER BY product_id;",
    },
    {
      title: "Display order dates and statuses",
      prompt: "Display order dates and statuses.",
      hint: "SELECT, FROM",
      starterSql: "SELECT order_date, status\nFROM orders;",
      solutionSql: "SELECT order_date, status\nFROM orders\nORDER BY order_id;",
    },
    {
      title: "Show customer signup dates",
      prompt: "Show customer signup dates.",
      hint: "SELECT, FROM",
      starterSql: "SELECT customer_id, signup_date\nFROM customers;",
      solutionSql: "SELECT customer_id, signup_date\nFROM customers\nORDER BY customer_id;",
    },
    {
      title: "Employees with salaries",
      prompt: "List employees with their salaries.",
      hint: "SELECT, FROM",
      starterSql: "SELECT emp_id, first_name, last_name, salary_cents\nFROM employees;",
      solutionSql: "SELECT emp_id, first_name, last_name, salary_cents\nFROM employees\nORDER BY emp_id;",
    },
    {
      title: "Products priced above 1000 cents",
      prompt: "Show products priced above 1000 cents.",
      hint: "WHERE, >",
      starterSql: "SELECT product_id, name, price_cents\nFROM products\nWHERE price_cents > 1000;",
      solutionSql: "SELECT product_id, name, price_cents\nFROM products\nWHERE price_cents > 1000\nORDER BY product_id;",
    },
    {
      title: "Reviews with rating 5",
      prompt: "Display reviews with rating 5.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM reviews\nWHERE rating = 5;",
      solutionSql: "SELECT *\nFROM reviews\nWHERE rating = 5\nORDER BY review_id;",
    },
    {
      title: "Show all shipments",
      prompt: "Show all shipments.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM shipments;",
      solutionSql: "SELECT *\nFROM shipments\nORDER BY shipment_id;",
    },
    {
      title: "Orders handled by employee_id = 1",
      prompt: "List orders handled by employee_id = 1.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM orders\nWHERE employee_id = 1;",
      solutionSql: "SELECT *\nFROM orders\nWHERE employee_id = 1\nORDER BY order_id;",
    },
    {
      title: "Products from category_id = 2",
      prompt: "Show products from category_id = 2.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM products\nWHERE category_id = 2;",
      solutionSql: "SELECT *\nFROM products\nWHERE category_id = 2\nORDER BY product_id;",
    },
    {
      title: "Suppliers from India",
      prompt: "Display suppliers from India.",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM suppliers\nWHERE country = 'India';",
      solutionSql: `SELECT *\nFROM suppliers\nWHERE country = ${sqlString("India")}\nORDER BY supplier_id;`,
    },
    {
      title: "Show all order_items",
      prompt: "Show all order_items.",
      hint: "SELECT, FROM",
      starterSql: "SELECT *\nFROM order_items;",
      solutionSql: "SELECT *\nFROM order_items\nORDER BY order_item_id;",
    },
    {
      title: "Quantity and unit_price from order_items",
      prompt: "Display quantity and unit_price from order_items.",
      hint: "SELECT, FROM",
      starterSql: "SELECT quantity, unit_price_cents\nFROM order_items;",
      solutionSql: "SELECT quantity, unit_price_cents\nFROM order_items\nORDER BY order_item_id;",
    },
    {
      title: "Customers ordered by signup_date",
      prompt: "Show customers ordered by signup_date.",
      hint: "ORDER BY",
      starterSql: "SELECT *\nFROM customers\nORDER BY signup_date;",
      solutionSql: "SELECT *\nFROM customers\nORDER BY signup_date, customer_id;",
    },
    {
      title: "Products ordered by price",
      prompt: "Show products ordered by price.",
      hint: "ORDER BY",
      starterSql: "SELECT *\nFROM products\nORDER BY price_cents;",
      solutionSql: "SELECT *\nFROM products\nORDER BY price_cents, product_id;",
    },
    {
      title: "Count total customers",
      prompt: "Count total customers.",
      hint: "COUNT(*)",
      starterSql: "SELECT COUNT(*)\nFROM customers;",
      solutionSql: "SELECT COUNT(*) AS total_customers\nFROM customers;",
    },
    {
      title: "Count total products",
      prompt: "Count total products.",
      hint: "COUNT(*)",
      starterSql: "SELECT COUNT(*)\nFROM products;",
      solutionSql: "SELECT COUNT(*) AS total_products\nFROM products;",
    },
    {
      title: "Count total orders",
      prompt: "Count total orders.",
      hint: "COUNT(*)",
      starterSql: "SELECT COUNT(*)\nFROM orders;",
      solutionSql: "SELECT COUNT(*) AS total_orders\nFROM orders;",
    },
    {
      title: "Distinct order statuses",
      prompt: "Show distinct order statuses.",
      hint: "DISTINCT",
      starterSql: "SELECT DISTINCT status\nFROM orders;",
      solutionSql: "SELECT DISTINCT status\nFROM orders\nORDER BY status;",
    },
    {
      title: "Distinct customer cities",
      prompt: "Show distinct customer cities.",
      hint: "DISTINCT",
      starterSql: "SELECT DISTINCT city\nFROM customers;",
      solutionSql: "SELECT DISTINCT city\nFROM customers\nORDER BY city;",
    },
    {
      title: "Employee first and last names",
      prompt: "Display employee first and last names.",
      hint: "SELECT, FROM",
      starterSql: "SELECT first_name, last_name\nFROM employees;",
      solutionSql: "SELECT first_name, last_name\nFROM employees\nORDER BY emp_id;",
    },
    {
      title: "Products with price between 500 and 2000",
      prompt: "Show products with price between 500 and 2000.",
      hint: "BETWEEN",
      starterSql: "SELECT product_id, name, price_cents\nFROM products\nWHERE price_cents BETWEEN 500 AND 2000;",
      solutionSql:
        "SELECT product_id, name, price_cents\nFROM products\nWHERE price_cents BETWEEN 500 AND 2000\nORDER BY product_id;",
    },
    {
      title: "Reviews after 2023-01-01",
      prompt: "Show reviews after 2023-01-01.",
      hint: "WHERE, >",
      starterSql: "SELECT *\nFROM reviews\nWHERE review_date > '2023-01-01';",
      solutionSql: "SELECT *\nFROM reviews\nWHERE review_date > '2023-01-01'\nORDER BY review_id;",
    },
    {
      title: "Orders ordered by order_date",
      prompt: "List orders ordered by order_date.",
      hint: "ORDER BY",
      starterSql: "SELECT *\nFROM orders\nORDER BY order_date;",
      solutionSql: "SELECT *\nFROM orders\nORDER BY order_date, order_id;",
    },
    {
      title: "Employees without manager_id",
      prompt: "Show employees without manager_id.",
      hint: "IS NULL",
      starterSql: "SELECT *\nFROM employees\nWHERE manager_id IS NULL;",
      solutionSql: "SELECT *\nFROM employees\nWHERE manager_id IS NULL\nORDER BY emp_id;",
    },
    {
      title: "Products ordered alphabetically",
      prompt: "Display products ordered alphabetically.",
      hint: "ORDER BY",
      starterSql: "SELECT *\nFROM products\nORDER BY name;",
      solutionSql: "SELECT *\nFROM products\nORDER BY name, product_id;",
    },
    {
      title: "Customers from a specific state (TX)",
      prompt: "Show customers from a specific state (TX).",
      hint: "WHERE",
      starterSql: "SELECT *\nFROM customers\nWHERE state = 'TX';",
      solutionSql: `SELECT *\nFROM customers\nWHERE state = ${sqlString("TX")}\nORDER BY customer_id;`,
    },
  ];

  for (let i = 0; i < easyProblems.length; i += 1) {
    problems.push(
      makeProblem({
        id: `E${pad3(i + 1)}`,
        difficulty: "easy",
        requiresJoin: false,
        ...easyProblems[i],
      }),
    );
  }

  // -----------------
  // Medium (70)
  // -----------------
  const mediumStates = ["TX", "CA", "WA", "MA", "CO", "FL", "IL", "OR", "NY", "PA"];
  for (let i = 0; i < mediumStates.length; i += 1) {
    const state = mediumStates[i];
    problems.push(
      makeProblem({
        id: `M${pad3(i + 1)}`,
        difficulty: "medium",
        title: `Customer spend by state (state=${state})`,
        prompt:
          `For customers in state=${state}, show customer_id, customer_name, orders_count, total_spend_cents. ` +
          "Include customers with no orders (total_spend_cents=0). Order by total_spend_cents DESC, customer_id.",
        hint: "LEFT JOIN, GROUP BY, COUNT(DISTINCT), SUM, COALESCE",
        starterSql:
          `SELECT\n  ...\nFROM customers c\nLEFT JOIN orders o ON ...\nLEFT JOIN order_items oi ON ...\nWHERE c.state = ${sqlString(state)}\nGROUP BY ...\nORDER BY total_spend_cents DESC, c.customer_id;`,
        solutionSql: `
          SELECT
            c.customer_id,
            c.first_name || ' ' || c.last_name AS customer_name,
            COUNT(DISTINCT o.order_id) AS orders_count,
            COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS total_spend_cents
          FROM customers c
          LEFT JOIN orders o ON o.customer_id = c.customer_id
          LEFT JOIN order_items oi ON oi.order_id = o.order_id
          WHERE c.state = ${sqlString(state)}
          GROUP BY c.customer_id, c.first_name, c.last_name
          ORDER BY total_spend_cents DESC, c.customer_id;
        `,
      }),
    );
  }

  const mediumEmployeeIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  for (let i = 0; i < mediumEmployeeIds.length; i += 1) {
    const empId = mediumEmployeeIds[i];
    problems.push(
      makeProblem({
        id: `M${pad3(10 + i + 1)}`,
        difficulty: "medium",
        title: `Employee revenue (emp_id=${empId})`,
        prompt:
          `For emp_id=${empId}, show emp_id, employee_name, department, orders_count, revenue_cents. ` +
          "Include employees with zero orders (revenue_cents=0).",
        hint: "JOIN, LEFT JOIN, GROUP BY, SUM, COALESCE",
        starterSql:
          `SELECT\n  ...\nFROM employees e\nJOIN departments d ON ...\nLEFT JOIN orders o ON ...\nLEFT JOIN order_items oi ON ...\nWHERE e.emp_id = ${empId}\nGROUP BY ...;`,
        solutionSql: `
          SELECT
            e.emp_id,
            e.first_name || ' ' || e.last_name AS employee_name,
            d.name AS department,
            COUNT(DISTINCT o.order_id) AS orders_count,
            COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS revenue_cents
          FROM employees e
          JOIN departments d ON d.dept_id = e.dept_id
          LEFT JOIN orders o ON o.employee_id = e.emp_id
          LEFT JOIN order_items oi ON oi.order_id = o.order_id
          WHERE e.emp_id = ${empId}
          GROUP BY e.emp_id, e.first_name, e.last_name, d.name
          ORDER BY e.emp_id;
        `,
      }),
    );
  }

  const mediumProductIds = [1, 2, 3, 4, 5, 6, 7, 8, 11, 14];
  for (let i = 0; i < mediumProductIds.length; i += 1) {
    const productId = mediumProductIds[i];
    problems.push(
      makeProblem({
        id: `M${pad3(20 + i + 1)}`,
        difficulty: "medium",
        title: `Who bought a product? (product_id=${productId})`,
        prompt:
          `For product_id=${productId}, list customer_id, customer_name, total_quantity purchased. ` +
          "Order by total_quantity DESC, customer_id.",
        hint: "JOIN, GROUP BY, SUM, ORDER BY",
        starterSql:
          `SELECT\n  ...\nFROM order_items oi\nJOIN orders o ON ...\nJOIN customers c ON ...\nJOIN products p ON ...\nWHERE p.product_id = ${productId}\nGROUP BY ...\nORDER BY total_quantity DESC, c.customer_id;`,
        solutionSql: `
          SELECT
            c.customer_id,
            c.first_name || ' ' || c.last_name AS customer_name,
            SUM(oi.quantity) AS total_quantity
          FROM order_items oi
          JOIN orders o ON o.order_id = oi.order_id
          JOIN customers c ON c.customer_id = o.customer_id
          JOIN products p ON p.product_id = oi.product_id
          WHERE p.product_id = ${productId}
          GROUP BY c.customer_id, c.first_name, c.last_name
          ORDER BY total_quantity DESC, c.customer_id;
        `,
      }),
    );
  }

  const mediumOrderIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  for (let i = 0; i < mediumOrderIds.length; i += 1) {
    const orderId = mediumOrderIds[i];
    problems.push(
      makeProblem({
        id: `M${pad3(30 + i + 1)}`,
        difficulty: "medium",
        title: `Order summary + shipping (order_id=${orderId})`,
        prompt:
          `For order_id=${orderId}, show order_id, status, customer_name, order_total_cents, shipping_state ` +
          "(NO_SHIPMENT / IN_TRANSIT / DELIVERED), carrier, shipped_date, delivered_date. Order by order_id.",
        hint: "JOIN, LEFT JOIN, SUM, GROUP BY, CASE",
        starterSql:
          `SELECT\n  ...\nFROM orders o\nJOIN customers c ON ...\nLEFT JOIN order_items oi ON ...\nLEFT JOIN shipments s ON ...\nWHERE o.order_id = ${orderId}\nGROUP BY ...\nORDER BY o.order_id;`,
        solutionSql: `
          SELECT
            o.order_id,
            o.status,
            c.first_name || ' ' || c.last_name AS customer_name,
            COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS order_total_cents,
            CASE
              WHEN s.shipment_id IS NULL THEN 'NO_SHIPMENT'
              WHEN s.delivered_date IS NULL THEN 'IN_TRANSIT'
              ELSE 'DELIVERED'
            END AS shipping_state,
            s.carrier,
            s.shipped_date,
            s.delivered_date
          FROM orders o
          JOIN customers c ON c.customer_id = o.customer_id
          LEFT JOIN order_items oi ON oi.order_id = o.order_id
          LEFT JOIN shipments s ON s.order_id = o.order_id
          WHERE o.order_id = ${orderId}
          GROUP BY
            o.order_id,
            o.status,
            c.first_name,
            c.last_name,
            s.shipment_id,
            s.carrier,
            s.shipped_date,
            s.delivered_date
          ORDER BY o.order_id;
        `,
      }),
    );
  }

  const mediumProductScopes = [
    { label: "category Electronics", where: `cat.name = ${sqlString("Electronics")}` },
    { label: "category Office", where: `cat.name = ${sqlString("Office")}` },
    { label: "category Kitchen", where: `cat.name = ${sqlString("Kitchen")}` },
    { label: "category Outdoors", where: `cat.name = ${sqlString("Outdoors")}` },
    { label: "category Books", where: `cat.name = ${sqlString("Books")}` },
    { label: "supplier = Acme Supply", where: `s.name = ${sqlString("Acme Supply")}` },
    { label: "supplier = Northwind Traders", where: `s.name = ${sqlString("Northwind Traders")}` },
    { label: "supplier = Contoso Parts", where: `s.name = ${sqlString("Contoso Parts")}` },
    { label: "supplier = Globex Manufacturing", where: `s.name = ${sqlString("Globex Manufacturing")}` },
    { label: "supplier = Initech Components", where: `s.name = ${sqlString("Initech Components")}` },
  ];

  for (let i = 0; i < mediumProductScopes.length; i += 1) {
    const f = mediumProductScopes[i];
    problems.push(
      makeProblem({
        id: `M${pad3(40 + i + 1)}`,
        difficulty: "medium",
        title: `Product sales + ratings (${f.label})`,
        prompt:
          `For products where ${f.label}, show product_id, product_name, category_name, supplier_name, ` +
          `total_quantity_sold, avg_rating (rounded to 2 decimals; NULL if no reviews). ` +
          "Order by total_quantity_sold DESC, product_id.",
        hint: "CTE, JOIN, LEFT JOIN, GROUP BY, AVG",
        starterSql:
          "WITH sales AS (...), ratings AS (...)\nSELECT ...\nFROM products p\nJOIN categories cat ON ...\nJOIN suppliers s ON ...\nLEFT JOIN sales ON ...\nLEFT JOIN ratings ON ...\nWHERE ...\nORDER BY ...;",
        solutionSql: `
          WITH sales AS (
            SELECT
              oi.product_id,
              SUM(oi.quantity) AS total_quantity_sold
            FROM order_items oi
            GROUP BY oi.product_id
          ),
          ratings AS (
            SELECT
              r.product_id,
              AVG(r.rating) AS avg_rating
            FROM reviews r
            GROUP BY r.product_id
          )
          SELECT
            p.product_id,
            p.name AS product_name,
            cat.name AS category_name,
            s.name AS supplier_name,
            COALESCE(sales.total_quantity_sold, 0) AS total_quantity_sold,
            ROUND(ratings.avg_rating, 2) AS avg_rating
          FROM products p
          JOIN categories cat ON cat.category_id = p.category_id
          JOIN suppliers s ON s.supplier_id = p.supplier_id
          LEFT JOIN sales ON sales.product_id = p.product_id
          LEFT JOIN ratings ON ratings.product_id = p.product_id
          WHERE ${f.where}
          ORDER BY total_quantity_sold DESC, p.product_id;
        `,
      }),
    );
  }

  const mediumSupplierFilters = [
    { label: "supplier_id=1", where: "s.supplier_id = 1" },
    { label: "supplier_id=2", where: "s.supplier_id = 2" },
    { label: "supplier_id=3", where: "s.supplier_id = 3" },
    { label: "supplier_id=4", where: "s.supplier_id = 4" },
    { label: "supplier_id=5", where: "s.supplier_id = 5" },
    { label: "country=USA", where: `s.country = ${sqlString("USA")}` },
    { label: "country=Canada", where: `s.country = ${sqlString("Canada")}` },
    { label: "country=Germany", where: `s.country = ${sqlString("Germany")}` },
    { label: "country=India", where: `s.country = ${sqlString("India")}` },
    { label: "all suppliers", where: "1 = 1" },
  ];

  for (let i = 0; i < mediumSupplierFilters.length; i += 1) {
    const f = mediumSupplierFilters[i];
    problems.push(
      makeProblem({
        id: `M${pad3(50 + i + 1)}`,
        difficulty: "medium",
        title: `Supplier product revenue (${f.label})`,
        prompt:
          `For ${f.label}, show product_id, product_name, supplier_name, revenue_cents (0 if never sold). ` +
          "Order by revenue_cents DESC, product_id.",
        hint: "JOIN, LEFT JOIN, SUM, GROUP BY, COALESCE",
        starterSql:
          "SELECT\n  ...\nFROM products p\nJOIN suppliers s ON ...\nLEFT JOIN order_items oi ON ...\nWHERE ...\nGROUP BY ...\nORDER BY revenue_cents DESC, p.product_id;",
        solutionSql: `
          SELECT
            p.product_id,
            p.name AS product_name,
            s.name AS supplier_name,
            COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS revenue_cents
          FROM products p
          JOIN suppliers s ON s.supplier_id = p.supplier_id
          LEFT JOIN order_items oi ON oi.product_id = p.product_id
          WHERE ${f.where}
          GROUP BY p.product_id, p.name, s.name
          ORDER BY revenue_cents DESC, p.product_id;
        `,
      }),
    );
  }

  const mediumStartDates = [
    "2024-05-01",
    "2024-05-05",
    "2024-05-10",
    "2024-06-01",
    "2024-06-15",
    "2024-07-01",
    "2024-07-15",
    "2024-08-01",
    "2024-09-01",
    "2024-10-01",
  ];
  for (let i = 0; i < mediumStartDates.length; i += 1) {
    const startDate = mediumStartDates[i];
    problems.push(
      makeProblem({
        id: `M${pad3(60 + i + 1)}`,
        difficulty: "medium",
        title: `Orders since date (since=${startDate})`,
        prompt:
          `List orders on/after ${startDate} with order_id, order_date, status, customer_name, order_total_cents. ` +
          "Order by order_date, order_id.",
        hint: "JOIN, LEFT JOIN, WHERE, GROUP BY, SUM",
        starterSql:
          `SELECT\n  ...\nFROM orders o\nJOIN customers c ON ...\nLEFT JOIN order_items oi ON ...\nWHERE o.order_date >= ${sqlString(startDate)}\nGROUP BY ...\nORDER BY o.order_date, o.order_id;`,
        solutionSql: `
          SELECT
            o.order_id,
            o.order_date,
            o.status,
            c.first_name || ' ' || c.last_name AS customer_name,
            COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS order_total_cents
          FROM orders o
          JOIN customers c ON c.customer_id = o.customer_id
          LEFT JOIN order_items oi ON oi.order_id = o.order_id
          WHERE o.order_date >= ${sqlString(startDate)}
          GROUP BY o.order_id, o.order_date, o.status, c.first_name, c.last_name
          ORDER BY o.order_date, o.order_id;
        `,
      }),
    );
  }

  // -----------------
  // Hard (40)
  // -----------------
  const hardStates = ["TX", "CA", "WA", "MA", "CO", "FL", "IL", "OR", "NY", "AZ"];
  for (let i = 0; i < hardStates.length; i += 1) {
    const state = hardStates[i];
    problems.push(
      makeProblem({
        id: `H${pad3(i + 1)}`,
        difficulty: "hard",
        title: `Rank customers by spend (state=${state})`,
        prompt:
          `For customers in state=${state}, show customer_id, customer_name, total_spend_cents, spend_rank (1 = highest spend). ` +
          "Include customers with zero spend. Order by spend_rank, customer_id.",
        hint: "CTE, LEFT JOIN, GROUP BY, DENSE_RANK() OVER",
        starterSql:
          `WITH customer_totals AS (...)\nSELECT ...\nFROM customer_totals\nORDER BY spend_rank, customer_id;`,
        solutionSql: `
          WITH customer_totals AS (
            SELECT
              c.customer_id,
              c.first_name || ' ' || c.last_name AS customer_name,
              COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS total_spend_cents
            FROM customers c
            LEFT JOIN orders o ON o.customer_id = c.customer_id
            LEFT JOIN order_items oi ON oi.order_id = o.order_id
            WHERE c.state = ${sqlString(state)}
            GROUP BY c.customer_id, c.first_name, c.last_name
          )
          SELECT
            customer_id,
            customer_name,
            total_spend_cents,
            DENSE_RANK() OVER (ORDER BY total_spend_cents DESC) AS spend_rank
          FROM customer_totals
          ORDER BY spend_rank, customer_id;
        `,
      }),
    );
  }

  const hardTopNByCategory = [
    { category: "Electronics", topN: 1 },
    { category: "Office", topN: 1 },
    { category: "Kitchen", topN: 1 },
    { category: "Outdoors", topN: 1 },
    { category: "Books", topN: 1 },
    { category: "Electronics", topN: 2 },
    { category: "Office", topN: 2 },
    { category: "Kitchen", topN: 2 },
    { category: "Outdoors", topN: 2 },
    { category: "Books", topN: 2 },
  ];

  for (let i = 0; i < hardTopNByCategory.length; i += 1) {
    const v = hardTopNByCategory[i];
    problems.push(
      makeProblem({
        id: `H${pad3(10 + i + 1)}`,
        difficulty: "hard",
        title: `Top ${v.topN} products by revenue (category=${v.category})`,
        prompt:
          `Within category=${v.category}, return the top ${v.topN} products by revenue_cents. ` +
          "Show product_id, product_name, category_name, revenue_cents, rn (1=highest). Order by rn.",
        hint: "CTE, JOIN, LEFT JOIN, GROUP BY, ROW_NUMBER() OVER",
        starterSql:
          "WITH product_revenue AS (...), ranked AS (...)\nSELECT ...\nFROM ranked\nWHERE rn <= ...\nORDER BY rn;",
        solutionSql: `
          WITH product_revenue AS (
            SELECT
              p.product_id,
              p.name AS product_name,
              cat.name AS category_name,
              COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS revenue_cents
            FROM products p
            JOIN categories cat ON cat.category_id = p.category_id
            LEFT JOIN order_items oi ON oi.product_id = p.product_id
            WHERE cat.name = ${sqlString(v.category)}
            GROUP BY p.product_id, p.name, cat.name
          ),
          ranked AS (
            SELECT
              *,
              ROW_NUMBER() OVER (ORDER BY revenue_cents DESC, product_id) AS rn
            FROM product_revenue
          )
          SELECT
            product_id,
            product_name,
            category_name,
            revenue_cents,
            rn
          FROM ranked
          WHERE rn <= ${v.topN}
          ORDER BY rn;
        `,
      }),
    );
  }

  for (let i = 0; i < mediumStartDates.length; i += 1) {
    const startDate = mediumStartDates[i];
    problems.push(
      makeProblem({
        id: `H${pad3(20 + i + 1)}`,
        difficulty: "hard",
        title: `Running revenue total (since=${startDate})`,
        prompt:
          `For orders on/after ${startDate}, show order_id, order_date, status, order_total_cents, running_total_cents. ` +
          "Order by order_date, order_id.",
        hint: "CTE, LEFT JOIN, GROUP BY, SUM() OVER (ORDER BY ...)",
        starterSql:
          "WITH order_totals AS (...)\nSELECT ...,\n  SUM(order_total_cents) OVER (ORDER BY ...) AS running_total_cents\nFROM order_totals\nORDER BY ...;",
        solutionSql: `
          WITH order_totals AS (
            SELECT
              o.order_id,
              o.order_date,
              o.status,
              COALESCE(SUM(oi.quantity * oi.unit_price_cents), 0) AS order_total_cents
            FROM orders o
            LEFT JOIN order_items oi ON oi.order_id = o.order_id
            WHERE o.order_date >= ${sqlString(startDate)}
            GROUP BY o.order_id, o.order_date, o.status
          )
          SELECT
            order_id,
            order_date,
            status,
            order_total_cents,
            SUM(order_total_cents) OVER (ORDER BY order_date, order_id) AS running_total_cents
          FROM order_totals
          ORDER BY order_date, order_id;
        `,
      }),
    );
  }

  for (let i = 0; i < hardStates.length; i += 1) {
    const state = hardStates[i];
    problems.push(
      makeProblem({
        id: `H${pad3(30 + i + 1)}`,
        difficulty: "hard",
        title: `Most expensive purchase per customer (state=${state})`,
        prompt:
          `For customers in state=${state}, find each customer's most expensive purchased item by unit_price_cents. ` +
          "Return customer_id, customer_name, order_id, product_name, unit_price_cents. Order by customer_id.",
        hint: "CTE, JOIN, ROW_NUMBER() OVER (PARTITION BY ...)",
        starterSql:
          "WITH purchases AS (...), ranked AS (...)\nSELECT ...\nFROM ranked\nWHERE rn = 1\nORDER BY customer_id;",
        solutionSql: `
          WITH purchases AS (
            SELECT
              c.customer_id,
              c.first_name || ' ' || c.last_name AS customer_name,
              o.order_id,
              p.product_id,
              p.name AS product_name,
              oi.unit_price_cents
            FROM customers c
            JOIN orders o ON o.customer_id = c.customer_id
            JOIN order_items oi ON oi.order_id = o.order_id
            JOIN products p ON p.product_id = oi.product_id
            WHERE c.state = ${sqlString(state)}
          ),
          ranked AS (
            SELECT
              *,
              ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY unit_price_cents DESC, product_id) AS rn
            FROM purchases
          )
          SELECT
            customer_id,
            customer_name,
            order_id,
            product_name,
            unit_price_cents
          FROM ranked
          WHERE rn = 1
          ORDER BY customer_id;
        `,
      }),
    );
  }

  const counts = problems.reduce(
    (acc, p) => {
      acc.total += 1;
      acc[p.difficulty] += 1;
      return acc;
    },
    { total: 0, easy: 0, medium: 0, hard: 0 },
  );

  if (counts.total !== 150 || counts.easy !== 40 || counts.medium !== 70 || counts.hard !== 40) {
    throw new Error(`Problem counts wrong: ${JSON.stringify(counts)}`);
  }

  const ids = new Set();
  for (const p of problems) {
    if (ids.has(p.id)) throw new Error(`Duplicate problem id: ${p.id}`);
    ids.add(p.id);
  }

  return problems;
}
