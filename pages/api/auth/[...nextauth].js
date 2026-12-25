import NextAuth from "next-auth";
import TwitterProvider from "next-auth/providers/twitter";
import FacebookProvider from "next-auth/providers/facebook";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import Auth0Provider from "next-auth/providers/auth0";
import CredentialsProvider from "next-auth/providers/credentials";
import User from "../../../models/User";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import clientPromise from "./lib/mongodb";
import bcrypt from "bcrypt";
import db from "../../../utils/db";

db.connectDb();

const providers = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      username: { label: "Username", type: "text", placeholder: "jsmith" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials, req) {
      const email = credentials.email;
      const password = credentials.password;
      const user = await User.findOne({ email });
      if (user) {
        return SignInUser({ password, user });
      } else {
        throw new Error("This email does not exist.");
      }
    },
  }),
  GitHubProvider({
    clientId: process.env.GITHUB_ID,
    clientSecret: process.env.GITHUB_SECRET,
  }),
  GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_ID,
    clientSecret:
      process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_SECRET,
  }),
  Auth0Provider({
    clientId: process.env.AUTH0_CLIENT_ID,
    clientSecret: process.env.AUTH0_CLIENT_SECRET,
    issuer: process.env.AUTH0_ISSUER,
  }),
];

if (
  (process.env.TWITTER_ID || process.env.TWITTER_CLIENT_ID) &&
  (process.env.TWITTER_SECRET || process.env.TWITTER_CLIENT_SECRET)
) {
  providers.push(
    TwitterProvider({
      clientId: process.env.TWITTER_ID || process.env.TWITTER_CLIENT_ID,
      clientSecret:
        process.env.TWITTER_SECRET || process.env.TWITTER_CLIENT_SECRET,
    })
  );
}

if (
  (process.env.FACEBOOK_ID || process.env.FACEBOOK_CLIENT_ID) &&
  (process.env.FACEBOOK_SECRET || process.env.FACEBOOK_CLIENT_SECRET)
) {
  providers.push(
    FacebookProvider({
      clientId: process.env.FACEBOOK_ID || process.env.FACEBOOK_CLIENT_ID,
      clientSecret:
        process.env.FACEBOOK_SECRET || process.env.FACEBOOK_CLIENT_SECRET,
    })
  );
}

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role || "user";
      } else if (!token.role && token.sub) {
        const dbUser = await User.findById(token.sub);
        if (dbUser) {
          token.role = dbUser.role || "user";
        }
      }
      return token;
    },
    async session({ session, token }) {
      let user = await User.findById(token.sub);
      session.user.id = token.sub || user?._id?.toString();
      session.user.role = user?.role || token.role || "user";
      token.role = session.user.role;
      return session;
    },
  },
  pages: {
    signIn: "/signin",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.JWT_SECRET,
};

export default NextAuth(authOptions);

const SignInUser = async ({ password, user }) => {
  if (!user.password) {
    throw new Error("Please enter your password.");
  }
  const testPassword = await bcrypt.compare(password, user.password);
  if (!testPassword) {
    throw new Error("Email or password is wrong!");
  }
  return user;
};
