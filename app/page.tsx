"use client";

import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const MAX_SELECTION = 3;

type MentorProfile = {
  id: string;
  name: string;
  nameEn: string;
  style: string;
  icon: string;
  description: string;
  scenarios: string;
  supportsGeneration: boolean;
};

type MentorApiResponse = {
  mentors: MentorProfile[];
  defaultMentors: string[];
};

type MentorResult = {
  mentorId: string;
  mentorName: string;
  style: string;
  status: "ok" | "error";
  reply?: string;
  reasoning?: {
    title: string;
    content: string;
  };
  errorMessage?: string;
};

function MentorToggle({
  mentor,
  active,
  onToggle,
}: {
  mentor: MentorProfile;
  active: boolean;
  onToggle: (id: string) => void;
}) {
  const disabled = !mentor.supportsGeneration;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && onToggle(mentor.id)}
      className={cn(
        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
        disabled && "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400",
        !disabled &&
          (active
            ? "border-amber-600 bg-amber-50 text-stone-900"
            : "border-stone-200 bg-white hover:border-amber-400 hover:bg-amber-50"),
      )}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900/90 text-lg text-amber-100">
          {mentor.icon}
        </span>
        <div>
          <p className="text-sm font-semibold text-stone-900">
            {mentor.name}
            <span className="ml-2 text-xs font-medium text-stone-500">
              {mentor.nameEn}
            </span>
          </p>
          <p className="text-xs text-stone-500">{mentor.style}</p>
        </div>
      </div>
      <Badge
        className={cn(
          "rounded-full px-3 py-1 text-xs",
          disabled
            ? "bg-stone-200 text-stone-500"
            : active
              ? "bg-amber-600 text-amber-50"
              : "bg-amber-100 text-amber-900",
        )}
      >
        {disabled ? "敬请期待" : active ? "已选" : "可选"}
      </Badge>
    </button>
  );
}

function ResponseCard({
  response,
  onCopy,
  isCopied,
}: {
  response: MentorResult;
  onCopy: (value: string, mentorId: string) => void;
  isCopied: boolean;
}) {
  const [open, setOpen] = useState(false);
  const isSuccess = response.status === "ok" && Boolean(response.reply);

  return (
    <Card className="h-full border-stone-200 bg-white/95 shadow-sm">
      <CardHeader className="gap-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg text-stone-900">
              {response.mentorName}
            </CardTitle>
            <CardDescription className="text-sm text-stone-500">
              {response.style}
            </CardDescription>
          </div>
          <Badge className="bg-stone-900 text-stone-100 uppercase">
            {response.mentorId}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isSuccess ? (
          <p className="rounded-2xl bg-stone-900/5 p-4 text-sm leading-6 text-stone-800">
            {response.reply}
          </p>
        ) : (
          <p className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-600">
            {response.errorMessage ?? "生成失败，请稍后再试。"}
          </p>
        )}

        {response.reasoning && isSuccess && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl bg-stone-100 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-200"
            >
              <span>{response.reasoning.title}</span>
              <span className="text-xs text-stone-500">{open ? "收起" : "展开"}</span>
            </button>
            {open && (
              <div className="rounded-xl border border-stone-200 bg-white p-3 text-sm leading-6 text-stone-700">
                {response.reasoning.content}
              </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          variant="outline"
          disabled={!isSuccess}
          onClick={() => response.reply && onCopy(response.reply, response.mentorId)}
        >
          {isCopied ? "✓ 已复制" : "复制话术"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function HomePage() {
  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [selectedMentors, setSelectedMentors] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [responses, setResponses] = useState<MentorResult[]>([]);
  const [copiedMentorId, setCopiedMentorId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [showMentorPanel, setShowMentorPanel] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchMentors = async () => {
      try {
        const res = await fetch("/api/mentors");
        if (!res.ok) {
          throw new Error("failed");
        }
        const data = (await res.json()) as MentorApiResponse;
        if (mounted) {
          setMentors(data.mentors);
          setSelectedMentors(data.defaultMentors);
        }
      } catch (err) {
        console.error(err);
        if (mounted) {
          setError("加载智者列表失败，请刷新页面。");
        }
      }
    };

    fetchMentors();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(null), 2400);
    return () => clearTimeout(timer);
  }, [hint]);

  const availableMentors = useMemo(
    () => mentors.filter((mentor) => mentor.supportsGeneration),
    [mentors],
  );

  const disabledSend = isLoading || message.trim().length === 0;

  const toggleMentor = (id: string) => {
    setSelectedMentors((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= MAX_SELECTION) {
        setHint("一次最多保留三位智者，请先取消一个。");
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleCopy = async (value: string, mentorId: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMentorId(mentorId);
      setTimeout(() => setCopiedMentorId(null), 2000);
    } catch (err) {
      console.error(err);
      setError("复制失败，请手动选择文本。");
    }
  };

  const handleSend = async () => {
    const trimmed = message.trim();
    if (trimmed.length === 0) {
      setError("请先输入想请教智者的问题。");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: trimmed,
          selectedMentors:
            selectedMentors.length > 0 ? selectedMentors : undefined,
        }),
      });

      if (!res.ok) {
        throw new Error("generate failed");
      }

      const data = (await res.json()) as { responses: MentorResult[] };
      setResponses(data.responses);
    } catch (err) {
      console.error(err);
      setError("智者暂时没有灵感，稍后再试一次。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf7f0] via-[#f7f2ea] to-[#ebe2d5] text-stone-900">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header className="space-y-4 text-center">
          <Badge className="mx-auto bg-amber-600 text-amber-50">智者回复助手</Badge>
          <h1 className="text-3xl font-semibold text-stone-900">
            把你的问题交给历史上的智者
          </h1>
          <p className="text-sm leading-6 text-stone-600">
            直接写下你想请教的问题，苏格拉底、富兰克林、罗杰斯会给出各自的真知灼见。
            需要更换阵容时，再展开高级设置挑选不同风格的导师。
          </p>
        </header>

        <section className="space-y-4">
          <div className="rounded-3xl border border-stone-200 bg-white/95 p-6 shadow-sm">
            <Textarea
              placeholder="例如：我在准备 AI 产品发布，团队对节奏意见不统一，该怎么协调？"
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              className="min-h-[140px] resize-none text-base"
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowMentorPanel((prev) => !prev)}
                >
                  {showMentorPanel ? "收起智者阵容" : "高级设置：调整智者"}
                </Button>
                {hint && <span className="text-xs text-stone-500">{hint}</span>}
              </div>
              <Button
                type="button"
                className="h-11 rounded-2xl px-6 text-base font-semibold"
                disabled={disabledSend}
                onClick={handleSend}
              >
                {isLoading ? "智者思考中…" : "发送给智者"}
              </Button>
            </div>

            {showMentorPanel && (
              <div className="mt-5 space-y-3">
                <p className="text-sm font-medium text-stone-600">
                  最多同时聆听三位智者，默认阵容已为你选好。
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {availableMentors.map((mentor) => (
                    <MentorToggle
                      key={mentor.id}
                      mentor={mentor}
                      active={selectedMentors.includes(mentor.id)}
                      onToggle={toggleMentor}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
              {error}
            </p>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-stone-900">智者的回答</h2>
            {responses.length > 0 && (
              <span className="text-xs text-stone-500">
                共 {responses.filter((item) => item.status === "ok").length} 条有效回复
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((key) => (
                <Card
                  key={key}
                  className="h-full animate-pulse border-stone-200 bg-white/70"
                >
                  <CardHeader>
                    <div className="h-5 w-32 rounded-full bg-stone-200/70" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="h-4 w-11/12 rounded-full bg-stone-200/70" />
                    <div className="h-4 w-10/12 rounded-full bg-stone-200/70" />
                    <div className="h-4 w-8/12 rounded-full bg-stone-200/70" />
                  </CardContent>
                  <CardFooter>
                    <div className="h-9 w-24 rounded-full bg-stone-200/70" />
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : responses.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {responses.map((response) => (
                <ResponseCard
                  key={response.mentorId}
                  response={response}
                  onCopy={handleCopy}
                  isCopied={copiedMentorId === response.mentorId}
                />
              ))}
            </div>
          ) : (
            <Card className="border-dashed border-stone-300 bg-white/70">
              <CardContent className="py-12 text-center text-sm text-stone-500">
                智者的见解会显示在这里。写下你的问题，然后点击“发送给智者”。
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}
