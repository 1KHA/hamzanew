"use client";
import Button from "@/app/components/button/Button";
import "@/app/styles/Button.css";
import { useRouter, usePathname } from "next/navigation";
import { st } from "@/app/_lib/static-text";

export default function NotFound() {
  const router = useRouter();
  // The address bar keeps the original URL (hidden sections are rewritten here
  // rather than redirected), so this is the path the visitor actually asked for.
  const pathname = usePathname();

  return (
    <div className="content !flex !items-center !justify-center !min-h-[80vh]">
      <div className="section-spacing-5xl !flex !flex-col !items-center !justify-center !gap-16">
        <img
          src="/assets/image/404.png"
          width={450}
          height={324}
          alt={st("notFound", "imageAlt")}
        />
        <div className="!flex !flex-col !gap-8 !items-center !justify-center">
          <div className="!flex !flex-col !gap-4 !items-center !justify-center">
            <h1 className="display-xs-semibold">{st("notFound", "heading")}</h1>
            <p className="text-lg-medium !font-normal">
              {st("notFound", "message")}
            </p>
            {pathname && (
              <p className="text-sm-regular text-gray-500">
                {st("notFound", "requestedPathLabel")}{" "}
                <code dir="ltr" className="!font-mono">
                  {pathname}
                </code>
              </p>
            )}
          </div>
          <Button
            label={st("notFound", "backHome")}
            variant="primary-brand"
            size="lg"
            onClick={() => router.push("/")}
          />
        </div>
      </div>
    </div>
  );
}
