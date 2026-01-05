'use client';

import { useEffect, useState } from 'react';
import { blogApi } from '@/lib/api';

interface UseViewTrackingOptions {
  slug: string;
  threshold?: number; // Percentage of page that needs to be scrolled (0-1)
  timeThreshold?: number; // Time in milliseconds before counting view
  enabled?: boolean;
}

export function useViewTracking({
  slug,
  threshold = 0.5,
  timeThreshold = 10000, // 10 seconds
  enabled = true
}: UseViewTrackingOptions) {
  const [viewCounted, setViewCounted] = useState(false);

  useEffect(() => {
    if (!enabled || !slug || viewCounted) return;

    let timeoutId: NodeJS.Timeout;
    let scrollListenerAdded = false;

    // Time-based tracking
    const timeBasedTracking = () => {
      timeoutId = setTimeout(async () => {
        if (!viewCounted) {
          try {
            await blogApi.incrementViews(slug);
            setViewCounted(true);
            console.log('View counted (time-based) for:', slug);
          } catch (error) {
            console.error('Failed to increment view:', error);
          }
        }
      }, timeThreshold);
    };

    // Scroll-based tracking
    const scrollBasedTracking = () => {
      const handleScroll = async () => {
        if (viewCounted) return;

        const scrolled = window.scrollY;
        const viewHeight = window.innerHeight;
        const fullHeight = document.body.scrollHeight;
        
        // If user has scrolled past the threshold
        if (scrolled + viewHeight > fullHeight * threshold) {
          try {
            await blogApi.incrementViews(slug);
            setViewCounted(true);
            console.log('View counted (scroll-based) for:', slug);
            window.removeEventListener('scroll', handleScroll);
          } catch (error) {
            console.error('Failed to increment view:', error);
          }
        }
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      scrollListenerAdded = true;
      
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    };

    // Start both tracking methods
    timeBasedTracking();
    const cleanupScroll = scrollBasedTracking();

    // Cleanup function
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (cleanupScroll) {
        cleanupScroll();
      }
    };
  }, [slug, threshold, timeThreshold, enabled, viewCounted]);

  return { viewCounted };
}

export default useViewTracking;