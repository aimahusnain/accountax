import NextAuth from "next-auth"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { accounts, sessions, users, verificationTokens } from "@/db/schema"
import { isRole } from "@/lib/rbac"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "database" },
  pages: {
    signIn: "/sign-in",
    error: "/auth/error",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? "").trim().toLowerCase()
        const password = String(credentials?.password ?? "")
        if (!email || !password) return null

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .limit(1)

        if (!user?.password) return null
        const isValid = await bcrypt.compare(password, user.password)
        if (!isValid) return null

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Accounts are provisioned via /api/register (admin key only).
      // Block OAuth sign-ins for unknown emails so the adapter can't
      // auto-create users and bypass that flow.
      if (account?.provider !== "credentials") {
        const email = user.email?.trim().toLowerCase()
        if (!email) return false
        const [existing] = await db
          .select({ id: users.id, inviteToken: users.inviteToken })
          .from(users)
          .where(eq(users.email, email))
          .limit(1)
        // Unknown emails and unaccepted invitations are both blocked.
        if (!existing || existing.inviteToken) return false
      }
      return true
    },
    session({ session, user }) {
      if (session.user) {
        const dbUser = user as typeof user & {
          role?: string
          companyId?: string | null
        }
        session.user.id = user.id
        session.user.role = isRole(dbUser.role) ? dbUser.role : "viewer"
        session.user.companyId = dbUser.companyId ?? null
      }
      return session
    },
  },
})
