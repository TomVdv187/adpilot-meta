import { PrismaSessionStorage } from '@shopify/shopify-app-session-storage-prisma'
import { shopifyApp } from '@shopify/shopify-app-remix/server'
import { prisma } from './prisma'

const sessionStorage = new PrismaSessionStorage(prisma)

export const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY!,
  apiSecretKey: process.env.SHOPIFY_API_SECRET!,
  scopes: process.env.SCOPES?.split(',') || [],
  appUrl: process.env.SHOPIFY_APP_URL || process.env.HOST || 'http://localhost:3000',
  sessionStorage,
  distribution: 'AppDistribution.AppStore',
  apiVersion: 'LATEST',
})

export const authenticate = shopify.authenticate