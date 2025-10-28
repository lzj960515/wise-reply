import { NextResponse } from "next/server";

import { defaultMentorIds, mentorProfiles } from "@/lib/mentors";

export async function GET() {
  return NextResponse.json({
    mentors: mentorProfiles,
    defaultMentors: defaultMentorIds,
  });
}
