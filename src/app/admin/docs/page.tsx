'use client';

import React from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';

// Dynamically import the comprehensive documentation component
const ApiDocumentation = dynamic(() => import('@/components/admin/ApiDocumentation'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-300">Loading API Documentation...</p>
      </div>
    </div>
  )
});

export default function ApiDocsPage() {
  return (
    <>
      <Head>
        <title>API Documentation - Spec2 Admin</title>
        <meta name="description" content="Comprehensive API documentation for Spec2 platform with detailed explanations, examples, and interactive testing" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Full-featured API documentation with sidebar navigation */}
      <ApiDocumentation />
    </>
  );
}
