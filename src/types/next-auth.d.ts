import type { DefaultSession } from "next-auth"
import type { Role } from "@/lib/rbac"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: Role
      companyId: string | null
    } & DefaultSession["user"]
  }
}
