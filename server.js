import http from "node:http";
import { readFile, writeFile } from "node:fs/promises";

const PORT = 3000;
const FILE = "./products.json";

async function readProducts() {
  const data = await readFile(FILE, "utf-8");
  return JSON.parse(data);
}

async function writeProducts(data) {
  await writeFile(FILE, JSON.stringify(data, null, 2));
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");

  // GET ALL
  if (req.method === "GET" && req.url === "/products") {
    const products = await readProducts();
    return res.end(JSON.stringify(products));
  }

  // GET BY ID
  if (req.method === "GET" && req.url.startsWith("/products/")) {
    const id = Number(req.url.split("/")[2]);
    const products = await readProducts();
    const product = products.find(p => p.id === id);

    if (!product) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "Product not found" }));
    }

    return res.end(JSON.stringify(product));
  }

  // POST
  if (req.method === "POST" && req.url === "/products") {
    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", async () => {
      const products = await readProducts();
      const newProduct = {
        id: products.length ? products.at(-1).id + 1 : 1,
        ...JSON.parse(body)
      };

      products.push(newProduct);
      await writeProducts(products);

      res.statusCode = 201;
      res.end(JSON.stringify(newProduct));
    });

    return;
  }

  // PUT
  if (req.method === "PUT" && req.url.startsWith("/products/")) {
    const id = Number(req.url.split("/")[2]);
    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", async () => {
      const products = await readProducts();
      const index = products.findIndex(p => p.id === id);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "Product not found" }));
      }

      products[index] = { id, ...JSON.parse(body) };
      await writeProducts(products);

      res.end(JSON.stringify(products[index]));
    });

    return;
  }

  // DELETE
  if (req.method === "DELETE" && req.url.startsWith("/products/")) {
    const id = Number(req.url.split("/")[2]);
    const products = await readProducts();
    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "Product not found" }));
    }

    products.splice(index, 1);
    await writeProducts(products);

    return res.end(JSON.stringify({ message: "Deleted" }));
  }

  // ❗ DEFAULT ROUTE (MUHIM)
  res.statusCode = 404;
  res.end(JSON.stringify({ message: "Route not found" }));
});

server.listen(PORT, () => {
  console.log(`Server running http://localhost:${PORT}`);
});
