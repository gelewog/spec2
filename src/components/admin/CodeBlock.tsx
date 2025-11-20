'use client';

import React, { useEffect, useRef } from 'react';

// Import Prism components
import Prism from 'prismjs';

// Import Prism languages
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-bash';

interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
  showCopy?: boolean;
  className?: string;
}

export default function CodeBlock({
  code,
  language,
  title,
  showCopy = true,
  className = ''
}: CodeBlockProps) {
  const codeRef = useRef<HTMLElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = React.useState(false);

  // Highlight code when component mounts or code changes
  useEffect(() => {
    if (codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div
      className={`bg-gray-900 dark:bg-gray-900 text-gray-100 rounded-lg overflow-hidden ${className}`}
      style={{
        fontFamily: '"JetBrains Mono", Consolas, Monaco, "Courier New", monospace'
      }}
    >
      {/* Header */}
      {(title || showCopy) && (
        <div className="flex items-center justify-between px-6 py-4 bg-gray-800 border-b border-gray-700">
          {title && (
            <span className="text-sm font-medium text-gray-300">{title}</span>
          )}
          <div className="flex items-center space-x-2 ml-auto">
            <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
              {language.toUpperCase()}
            </span>
            {showCopy && (
              <button
                onClick={handleCopy}
                className={`text-xs px-3 py-1 rounded transition-colors ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
                style={{
                  backgroundColor: copied ? '#059669' : '#374151',
                  color: copied ? 'white' : '#d1d5db'
                }}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Code */}
      <div className="p-4 overflow-x-auto">
        <pre
          ref={preRef}
          className="text-sm leading-relaxed"
          style={{
            margin: 0,
            padding: 0,
            background: 'transparent',
            color: '#f8f8f2',
            fontSize: '14px',
            lineHeight: '1.5',
            fontFamily: 'inherit'
          }}
        >
          <code
            ref={codeRef}
            className={`language-${language}`}
            style={{
              background: 'transparent',
              color: 'inherit',
              fontSize: 'inherit',
              fontFamily: 'inherit'
            }}
          >
            {code}
          </code>
        </pre>
      </div>
    </div>
  );
}

// Custom CSS styles for Prism.js highlighting - inline styles to avoid PostCSS issues
const customPrismStyles = `
  .language-json .token.property {color: #f92672}
  .language-json .token.string {color: #e6db74}
  .language-json .token.number {color: #ae81ff}
  .language-json .token.boolean {color: #66d9ef}
  .language-json .token.null,
  .language-json .token.undefined {color: #75715e}

  .language-typescript .token.keyword {color: #f92672}
  .language-typescript .token.string {color: #e6db74}
  .language-typescript .token.number {color: #ae81ff}
  .language-typescript .token.function {color: #a6e22e}
  .language-typescript .token.comment {color: #75715e}

  .language-javascript .token.keyword {color: #f92672}
  .language-javascript .token.string {color: #e6db74}
  .language-javascript .token.function {color: #a6e22e}
  .language-javascript .token.comment {color: #75715e}

  .language-bash .token.function {color: #a6e22e}
  .language-bash .token.string {color: #e6db74}
  .language-bash .token.comment {color: #75715e}
`;

// Inject custom styles if in browser
if (typeof window !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = customPrismStyles;
  document.head.appendChild(styleSheet);
}
