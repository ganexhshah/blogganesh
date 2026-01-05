'use client';

import { CodeBlock, InlineCode } from './ui/code-block';
import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';

interface ContentRendererProps {
  content: string;
}

export function ContentRenderer({ content }: ContentRendererProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!contentRef.current) return;

    // Set the initial HTML content
    contentRef.current.innerHTML = content;

    // Find and replace code blocks
    const codeBlocks = contentRef.current.querySelectorAll('pre code');
    codeBlocks.forEach((codeElement) => {
      const preElement = codeElement.parentElement;
      if (!preElement) return;

      const codeText = codeElement.textContent || '';
      const language = codeElement.className.match(/language-(\w+)/)?.[1] || '';

      // Create a wrapper div
      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';
      
      // Insert wrapper before the pre element
      preElement.parentNode?.insertBefore(wrapper, preElement);
      
      // Remove the original pre element
      preElement.remove();

      // Render the React component
      const root = createRoot(wrapper);
      root.render(<CodeBlock language={language}>{codeText}</CodeBlock>);
    });

    // Find and replace inline code
    const inlineCodes = contentRef.current.querySelectorAll('code:not(pre code)');
    inlineCodes.forEach((codeElement) => {
      const codeText = codeElement.textContent || '';
      
      // Create a wrapper span
      const wrapper = document.createElement('span');
      wrapper.className = 'inline-code-wrapper';
      
      // Insert wrapper before the code element
      codeElement.parentNode?.insertBefore(wrapper, codeElement);
      
      // Remove the original code element
      codeElement.remove();

      // Render the React component
      const root = createRoot(wrapper);
      root.render(<InlineCode>{codeText}</InlineCode>);
    });

  }, [content]);

  return (
    <div className="prose prose-sm sm:prose max-w-none">
      <div 
        ref={contentRef}
        className="text-gray-700 leading-relaxed space-y-4 sm:space-y-6"
      />
    </div>
  );
}