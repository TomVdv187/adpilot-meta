import { NextRequest } from 'next/server'
import { shopify } from '@/lib/shopify'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { session, admin } = await shopify.auth.callback({
    rawRequest: request,
  })

  if (session && admin) {
    const shop = await admin.rest.resources.Shop.all({ session })
    const shopData = shop.data[0]

    await prisma.store.upsert({
      where: { shopDomain: session.shop },
      update: { 
        accessToken: session.accessToken,
        currency: shopData.currency || 'USD',
        locale: shopData.primary_locale || 'en',
      },
      create: {
        shopDomain: session.shop,
        accessToken: session.accessToken,
        currency: shopData.currency || 'USD',
        locale: shopData.primary_locale || 'en',
      }
    })
  }

  const redirectUrl = shopify.config.appUrl + '/app'
  return Response.redirect(redirectUrl)
}

export async function POST(request: NextRequest) {
  return GET(request)
}