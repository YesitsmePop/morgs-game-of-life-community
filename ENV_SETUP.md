# Environment Variables Setup for Vercel Deployment

This project requires the following environment variables to be configured in Vercel:

## Required Environment Variables

1. **NEXT_PUBLIC_SUPABASE_URL**
   - Your Supabase project URL
   - Format: `https://your-project-id.supabase.co`
   - Get this from: [Supabase Dashboard](https://supabase.com/dashboard) → Your Project → Settings → API

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
   - Your Supabase anonymous/public key
   - Get this from: [Supabase Dashboard](https://supabase.com/dashboard) → Your Project → Settings → API

## Setup Instructions

1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project (or create a new one)
3. Go to Settings → Environment Variables
4. Add the environment variables listed above
5. Copy the values from your Supabase project settings
6. Redeploy your project

## Local Development

For local development, create a `.env.local` file in the root directory with the same variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

**Note:** Never commit `.env.local` or any files containing real credentials to version control.
