import { useCallback, useEffect, useMemo, useState } from "react";
import { MOCK_VIDEOS } from "../constants";
import { Video, UserPrefs } from "../types";
import { sortFeed } from "../utils";

interface UseVideoFeedOptions {
  prefs: UserPrefs;
}

interface UseVideoFeedResult {
  videos: Video[];
  sortedVideos: Video[];
  loading: boolean;
  error: string | null;
  markAsSeen: (id: string) => void;
  refetch: () => Promise<void>;
}

export function useVideoFeed({
  prefs,
}: UseVideoFeedOptions): UseVideoFeedResult {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await new Promise<void>((r) => setTimeout(r, 300)); // simule latence réseau
      setVideos(MOCK_VIDEOS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  // useMemo garantit que le tri ne se recalcule que si videos ou prefs changent
  const sortedVideos = useMemo(() => sortFeed(videos, prefs), [videos, prefs]);

  const markAsSeen = useCallback((id: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, alreadySeen: true } : v)),
    );
  }, []);

  return {
    videos,
    sortedVideos,
    loading,
    error,
    markAsSeen,
    refetch: fetchVideos,
  };
}
