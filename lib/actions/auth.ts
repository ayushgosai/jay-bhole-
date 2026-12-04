"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword, hashPassword } from "@/lib/auth/password";
import { setSessionCookie, clearSessionCookie } from "@/lib/auth/session";
import { checkRateLimit, recordFailedAttempt, resetRateLimit } from "@/lib/auth/rate-limit";
import { loginSchema } from "@/lib/validations/auth.schema";

export async function loginAction(formData: FormData) {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

  // 1. Check Rate Limit
  const rateLimit = checkRateLimit(ip);
  if (!rateLimit.allowed) {
    return {
      ok: false,
      error: `Too many failed attempts. Please wait ${rateLimit.remainingLockoutSeconds || 60} seconds before trying again.`,
    };
  }

  // 2. Validate input
  const rawData = {
    username: formData.get("username"),
    password: formData.get("password"),
    rememberMe: formData.get("rememberMe") === "on" || formData.get("rememberMe") === "true",
  };

  const parsed = loginSchema.safeParse(rawData);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please enter both username and password.",
    };
  }

  const { username, password, rememberMe } = parsed.data;

  // 3. Timing-safe lookup
  let user = null;
  try {
    user = await prisma.adminUser.findUnique({
      where: { username },
    });
  } catch (err) {
    console.error("[loginAction] Database error:", err);
    return {
      ok: false,
      error: "Unable to connect to the database. Please verify MONGODB_URI and network access.",
    };
  }

  // Always run bcrypt comparison to prevent user enumeration timing attacks
  const dummyHash = "$2a$12$e8k404wFzFk6qY54u4w37.3r3V11pC652D0vE6oJ6wJqN9F10q7F6";
  const isValid = user
    ? await verifyPassword(password, user.passwordHash)
    : await verifyPassword(password, dummyHash);

  if (!user || !isValid) {
    const rateCheck = recordFailedAttempt(ip);
    if (rateCheck.isLocked) {
      return {
        ok: false,
        error: `Too many failed attempts. Account temporarily locked for 60 seconds.`,
      };
    }
    return {
      ok: false,
      error: "Invalid username or password.",
    };
  }

  // 4. Success -> Reset rate limit, create signed session cookie
  resetRateLimit(ip);
  await setSessionCookie(user.username, !!rememberMe);

  return { ok: true };
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/login");
}
