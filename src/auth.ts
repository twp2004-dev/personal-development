import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { consumeRateLimit, peekRetryAfter, resetRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
// 用户不存在时也执行一次 bcrypt 比较，降低通过响应时间枚举邮箱的风险。
const DUMMY_HASH = bcrypt.hashSync("timing-equalizer-not-a-real-password", 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "邮箱与密码",
      credentials: {
        email: { label: "邮箱", type: "email" },
        password: { label: "密码", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        const throttleKey = `login:${email}`;
        if (peekRetryAfter(throttleKey, LOGIN_LIMIT, LOGIN_WINDOW_MS) > 0) {
          return null;
        }
        const user = await prisma.user.findUnique({ where: { email } });
        const hash = user?.passwordHash ?? DUMMY_HASH;
        const passwordOk = await bcrypt.compare(password, hash);
        if (!user || !user.passwordHash || !passwordOk) {
          consumeRateLimit(throttleKey, LOGIN_LIMIT, LOGIN_WINDOW_MS);
          return null;
        }
        resetRateLimit(throttleKey);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : token.sub ?? "";
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "USER";
      }
      return session;
    },
  },
});
