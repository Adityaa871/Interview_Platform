import { Router } from "express";
import { protectRoute } from "../middleware/protectRoute.js";

const router = Router();
const runtimes = new Map([
  ["javascript", { language: "javascript", version: "18.15.0", name: "main.js" }],
  ["python", { language: "python", version: "3.10.0", name: "main.py" }],
  ["java", { language: "java", version: "15.0.2", name: "Main.java" }],
]);

export async function runCode(req, res) {
  const { language, code } = req.body ?? {};
  const runtime = runtimes.get(language);
  if (!runtime || typeof code !== "string" || !code.trim()) {
    return res.status(400).json({ message: "Choose a supported language and enter code." });
  }
  const base = process.env.PISTON_API_URL ||
    (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:2000/api/v2");
  if (!base) return res.status(503).json({ message: "The code runner has not been configured." });
  const headers = { "Content-Type": "application/json" };
  if (process.env.PISTON_AUTHORIZATION) headers.Authorization = process.env.PISTON_AUTHORIZATION;
  try {
    const response = await fetch(base.replace(/\/$/, "") + "/execute", {
      method: "POST", headers, redirect: "error", signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        language: runtime.language, version: runtime.version,
        files: [{ name: runtime.name, content: code }],
      }),
    });
    if (!response.ok) return res.status(502).json({ message: "Code runner returned HTTP " + response.status });
    const { compile, run } = await response.json();
    const failure = [compile, run].find(stage => stage && (stage.code !== 0 || stage.signal || stage.status));
    if (failure) return res.json({ success: false, output: failure.stdout || "", error: failure.stderr || failure.message || "Execution failed." });
    if (!run) return res.status(502).json({ message: "Code runner returned no result." });
    return res.json({ success: true, output: run.stdout ?? run.output ?? "" });
  } catch {
    return res.status(503).json({ message: "Code runner unavailable. Check the Piston connection." });
  }
}

router.post("/execute", protectRoute, runCode);
export default router;
