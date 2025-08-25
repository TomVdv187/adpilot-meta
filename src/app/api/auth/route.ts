import { NextRequest } from 'next/server'
import { shopify } from '@/lib/shopify'

export async function GET(request: NextRequest) {
  return shopify.auth.begin({
    shop: request.nextUrl.searchParams.get('shop')!,
    callbackPath: '/api/auth/callback',
    isOnline: false,
    rawRequest: request,
  })
}

export async function POST(request: NextRequest) {
  return shopify.auth.begin({
    shop: request.nextUrl.searchParams.get('shop')!,
    callbackPath: '/api/auth/callback',
    isOnline: false,
    rawRequest: request,
  })
}