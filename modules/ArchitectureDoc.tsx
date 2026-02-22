import React from 'react';
import { Database, Shield, Server, FolderTree, TrendingUp, Briefcase } from 'lucide-react';

export const ArchitectureDoc: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto p-8">
      <h1 className="text-4xl font-display font-bold mb-2">System Architecture & Roadmap</h1>
      <p className="text-xl text-gray-600 font-serif italic mb-10">
        Blueprint for T&T Platform's evolution into a scalable SaaS ecosystem.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Database Strategy */}
        <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4 text-editorial-accent">
            <Database className="w-6 h-6" />
            <h2 className="text-xl font-bold font-sans uppercase tracking-wide">Database (Prisma + Postgres)</h2>
          </div>
          <div className="prose prose-sm text-gray-600">
            <p>Migrate from JSON to PostgreSQL using Prisma ORM. This ensures relational integrity for user data and content.</p>
            <pre className="bg-gray-50 p-3 rounded text-xs font-mono overflow-x-auto border border-gray-100">
{`model User {
  id        String   @id @default(uuid())
  email     String   @unique
  role      Role     @default(USER) // ADMIN, EDITOR, USER
  notes     Note[]
  // Relations to other modules
}

model Article {
  id        String   @id @default(uuid())
  slug      String   @unique
  title     String
  content   Json     // Rich text
  published Boolean  @default(false)
  authorId  String
  category  Category
}

enum Role {
  USER
  EDITOR
  ADMIN
}`}
            </pre>
          </div>
        </section>

        {/* RBAC & Security */}
        <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4 text-editorial-accent">
            <Shield className="w-6 h-6" />
            <h2 className="text-xl font-bold font-sans uppercase tracking-wide">Security & RBAC</h2>
          </div>
          <ul className="space-y-3 text-sm text-gray-700">
            <li><strong>Authentication:</strong> Use NextAuth.js (v5). Providers: Email/Password, Google.</li>
            <li><strong>Middleware:</strong> Next.js Middleware to protect routes (e.g., <code>/admin</code> requires Role='ADMIN').</li>
            <li><strong>Row Level Security:</strong> Ensure <code>Note</code> queries always include <code>{`where: { userId: session.user.id }`}</code>.</li>
            <li><strong>Private Content:</strong> Use Signed URLs (AWS S3 Presigned URLs) for premium PDF downloads.</li>
          </ul>
        </section>

        {/* Folder Structure */}
        <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4 text-editorial-accent">
            <FolderTree className="w-6 h-6" />
            <h2 className="text-xl font-bold font-sans uppercase tracking-wide">Production Structure</h2>
          </div>
          <div className="text-sm font-mono text-gray-600 bg-gray-50 p-4 rounded border border-gray-100">
            src/<br/>
            ├── app/ (Next.js App Router)<br/>
            │   ├── (auth)/<br/>
            │   ├── (dashboard)/<br/>
            │   │   ├── news/<br/>
            │   │   ├── pkm/<br/>
            │   │   └── admin/<br/>
            │   └── api/<br/>
            ├── components/<br/>
            │   ├── ui/ (Atomic design)<br/>
            │   └── features/ (Domain specific)<br/>
            ├── lib/ (Prisma, Utils)<br/>
            ├── services/ (PDF, Email, Stripe)<br/>
            └── types/
          </div>
        </section>

        {/* Deployment */}
        <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4 text-editorial-accent">
            <Server className="w-6 h-6" />
            <h2 className="text-xl font-bold font-sans uppercase tracking-wide">Deployment Strategy</h2>
          </div>
          <ul className="space-y-3 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="font-bold">Vercel:</span> Best for Next.js. Handles scaling, edge caching, and CI/CD automatically.
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold">Neon / Supabase:</span> For Serverless PostgreSQL. Scales down to zero for cost efficiency during dev.
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold">AWS S3:</span> Store article images and generated PDFs.
            </li>
            <li className="flex items-start gap-2">
              <span className="font-bold">Puppeteer:</span> Deploy on Vercel requires <code>chrome-aws-lambda</code> to stay within size limits.
            </li>
          </ul>
        </section>
        
        {/* Business Model */}
        <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 md:col-span-2">
          <div className="flex items-center gap-3 mb-4 text-editorial-accent">
             <Briefcase className="w-6 h-6" />
            <h2 className="text-xl font-bold font-sans uppercase tracking-wide">Monetization & Business Model</h2>
          </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-700">
              <div className="bg-gray-50 p-4 rounded">
                  <h3 className="font-bold mb-2">Freemium (News & Education)</h3>
                  <p>Basic news and financial literacy articles are free to drive traffic. Premium "Deep Dive" analysis requires a monthly subscription (€5/mo).</p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                  <h3 className="font-bold mb-2">Service Marketplace (IT & Legal)</h3>
                  <p>Lead generation model. T&T takes a commission (10-15%) for successful service bookings (Website dev, Legal consultation).</p>
              </div>
              <div className="bg-gray-50 p-4 rounded">
                  <h3 className="font-bold mb-2">B2B Job Board</h3>
                  <p>Companies pay to post featured jobs. "Concierge" HR service for finding specialized Vietnamese talent.</p>
              </div>
           </div>
        </section>

      </div>
    </div>
  );
};