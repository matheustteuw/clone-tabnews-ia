import { spawn } from "node:child_process";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30000;

async function waitForServer() {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error(`O servidor não respondeu em ${STARTUP_TIMEOUT_MS} ms.`);
}

// Sobe o build de produção (gerado antes pelo `npm test`) e o desliga no fim.
export default async function setup({ provide }) {
  const server = spawn("npx", ["next", "start", "--port", String(PORT)], {
    stdio: "ignore",
    detached: true,
  });

  const stopServer = () => {
    try {
      // Encerra o grupo de processos inteiro (npx + next start).
      process.kill(-server.pid, "SIGTERM");
    } catch {
      // O servidor já foi encerrado.
    }
  };

  try {
    await waitForServer();
  } catch (error) {
    stopServer();
    throw error;
  }

  provide("baseUrl", BASE_URL);

  return stopServer;
}
