import { NextResponse } from "next/server";
import { generateObject } from "ai";
import { z } from "zod";

import {
  MentorId,
  activeMentorIds,
  defaultMentorIds,
  isActiveMentorId,
  mentorProfiles,
  mentorSystemPrompts,
} from "@/lib/mentors";
import { getWiseReplyModel } from "@/lib/ai-client";

const requestSchema = z.object({
  userMessage: z.string().min(1, "userMessage is required"),
  selectedMentors: z.array(z.string()).min(1).max(3).optional(),
});

const structuredResponseSchema = z.object({
  reply: z.string(),
  reasoning: z.object({
    title: z.string(),
    content: z.string(),
  }),
});

type StructuredResponse = z.infer<typeof structuredResponseSchema>;

interface FormattedResponse {
  mentorId: MentorId;
  mentorName: string;
  style: string;
  status: "ok" | "error";
  reply?: string;
  reasoning?: StructuredResponse["reasoning"];
  errorMessage?: string;
}

function buildUserPrompt(userMessage: string) {
  return [
    `请回答提问者的问题: ${userMessage}`,
    "请遵循你的角色设定，并严格按照约定的 JSON 结构返回结果。",
  ].join("\n\n");
}

export async function POST(request: Request) {
  const start = performance.now();

  let parsedRequest;

  try {
    const payload = await request.json();
    parsedRequest = requestSchema.parse(payload);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "INVALID_REQUEST",
          message: "请求参数不完整或格式错误",
          details: error.flatten(),
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        error: "INVALID_JSON",
        message: "请求体不是合法的JSON",
      },
      { status: 400 },
    );
  }

  const { userMessage, selectedMentors } = parsedRequest;

  const requestedMentors =
    selectedMentors && selectedMentors.length > 0
      ? selectedMentors
      : defaultMentorIds;

  const dedupedMentors = Array.from(new Set(requestedMentors));
  const validMentors = dedupedMentors
    .filter((candidate): candidate is MentorId =>
      activeMentorIds.includes(candidate as MentorId),
    )
    .filter(isActiveMentorId);

  if (validMentors.length === 0) {
    return NextResponse.json(
      {
        error: "NO_VALID_MENTOR",
        message: "未选择可用的智者，请至少选择一位支持生成的角色。",
      },
      { status: 400 },
    );
  }

  const model = getWiseReplyModel();

  const responses = await Promise.all(
    validMentors.map(async (mentorId) => {
      const profile = mentorProfiles.find((item) => item.id === mentorId)!;

      try {
        const { object } = await generateObject({
          model,
          schema: structuredResponseSchema,
          system: mentorSystemPrompts[mentorId],
          prompt: buildUserPrompt(userMessage),
        });

        return {
          mentorId,
          mentorName: profile.name,
          style: profile.style,
          status: "ok" as const,
          reply: object.reply,
          reasoning: object.reasoning,
        } satisfies FormattedResponse;
      } catch (error) {
        console.error(`Failed to generate response for mentor ${mentorId}`, error);

        return {
          mentorId,
          mentorName: profile.name,
          style: profile.style,
          status: "error" as const,
          errorMessage: "生成回复时出现问题，请稍后再试。",
        } satisfies FormattedResponse;
      }
    }),
  );

  const durationMs = Math.round(performance.now() - start);

  return NextResponse.json({
    responses,
    meta: {
      durationMs,
      generatedAt: new Date().toISOString(),
    },
  });
}
