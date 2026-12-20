"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
const slot = process.env.NEXT_PUBLIC_ADSENSE_JOB_SLOT;

export default function ArticleAd() {
  const [ready, setReady] = useState(false);
  const requested = useRef(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (
      !client ||
      !slot ||
      !/^ca-pub-\d{16}$/.test(client) ||
      !/^\d+$/.test(slot)
    )
      return;
    let remaining = 60_000;
    let started = 0;
    let timer: number | undefined;
    function sync() {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        remaining -= performance.now() - started;
        timer = undefined;
      }
      if (document.visibilityState === "visible") {
        started = performance.now();
        timer = window.setTimeout(() => {
          document.removeEventListener("visibilitychange", sync);
          setReady(true);
        }, remaining);
      }
    }
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!ready || failed) return null;
  return (
    <aside
      aria-label="Advertisement"
      className="my-6 border-y border-border py-5 text-center"
    >
      <small>Advertisement</small>
      <ins
        className="adsbygoogle block"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <Script
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
        crossOrigin="anonymous"
        onError={() => setFailed(true)}
        onReady={() => {
          if (requested.current) return;
          requested.current = true;
          const host = window as Window & {
            adsbygoogle?: { push: (options: object) => unknown };
          };
          try {
            (host.adsbygoogle ??= Array<object>()).push({});
          } catch {
            setFailed(true);
          }
        }}
      />
    </aside>
  );
}
