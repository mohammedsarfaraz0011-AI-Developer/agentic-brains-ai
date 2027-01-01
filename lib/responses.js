// lib/responses.js: JSON answers with safe headers. public/_headers does not cover the API.
import { CONTENT } from '../public/content.js';

export const PHONE = CONTENT.contact.phone;

export const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", ...headers } });
