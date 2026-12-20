"use client";

import React from "react";
import {
  InstagramOutlined,
  LinkedinOutlined,
  WhatsAppOutlined,
} from "@ant-design/icons";
import { FOLLOW_US, type SocialChannelId } from "@/constants/jobs";
import { cn } from "@/utils/cn";

function TelegramIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

const CHANNEL_STYLE_MAP: Record<SocialChannelId, string> = {
  whatsapp: "bg-whatsapp",
  telegram: "bg-telegram",
  instagram: "bg-instagram",
  linkedin: "bg-linkedin",
};

const CHANNEL_ICON_MAP: Record<SocialChannelId, React.ReactNode> = {
  whatsapp: <WhatsAppOutlined aria-hidden="true" />,
  telegram: <TelegramIcon />,
  instagram: <InstagramOutlined aria-hidden="true" />,
  linkedin: <LinkedinOutlined aria-hidden="true" />,
};

export function FooterSocialLinks() {
  return (
    <div className="flex flex-wrap justify-between gap-2">
      {FOLLOW_US.items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          aria-label={item.label}
          title={item.label}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex size-11 items-center justify-center rounded-md border border-text/15 text-xl text-on-social transition-colors hover:border-text",
            CHANNEL_STYLE_MAP[item.id],
          )}
        >
          {CHANNEL_ICON_MAP[item.id]}
        </a>
      ))}
    </div>
  );
}

export default function FollowUs() {
  return (
    <section
      aria-labelledby="follow-us-heading"
      className="relative rounded-lg border border-border bg-surface-raised px-5 pb-6 pt-8 shadow-sm mt-6"
    >
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-bg px-2">
        <h2
          id="follow-us-heading"
          className="border border-border bg-surface-raised rounded-full px-5 py-1 text-base font-bold text-text whitespace-nowrap shadow-sm m-0"
        >
          {FOLLOW_US.title}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {FOLLOW_US.items.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "min-h-11 flex items-center gap-3 text-on-social font-semibold text-sm tab:text-base px-5 py-2.5 rounded-full no-underline hover:opacity-90 active:scale-[0.99] transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              CHANNEL_STYLE_MAP[item.id],
            )}
          >
            <span className="text-lg leading-none flex items-center">
              {CHANNEL_ICON_MAP[item.id]}
            </span>
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
