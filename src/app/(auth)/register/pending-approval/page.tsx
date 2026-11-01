import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/common/motion";
import { Icon } from "@/components/common/icon";

export const metadata: Metadata = {
  title: "Application under review",
};

export default function PendingApprovalPage() {
  return (
    <FadeIn className="mx-auto my-auto flex w-full max-w-110.5 flex-col items-center gap-10.5 text-center">
      <div className="flex max-w-108.75 flex-col items-center gap-6">
        <Image
          src="/images/mentor-review.png"
          alt=""
          width={235}
          height={196}
          loading="eager"
        />
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl leading-9 font-extrabold tracking-tight text-navy sm:text-4xl sm:leading-10">
            <span className="block">Mentor Application</span>
            <span className="block">Under Review</span>
          </h1>
          <p className="text-base leading-6 text-slate-500">
            <span className="sm:block">
              Your mentor application is under review.
            </span>{" "}
            We’ll email you once an admin verifies your profile.
          </p>
        </div>
      </div>
      <Link
        href="/dashboard"
        className="flex h-13.5 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 text-base leading-6 font-medium text-white transition outline-hidden hover:brightness-110 focus-visible:ring-4 focus-visible:ring-brand/25"
      >
        Go to Dashboard
        <Icon src="/icons/arrow-right.svg" />
      </Link>
    </FadeIn>
  );
}
