import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const busPassSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100),
  email: z.string().email("Enter a valid email address"),
  college: z.string().min(2, "College name is required").max(150),
  passType: z.enum(["Monthly", "Quarterly", "Yearly"]),
  source: z.string().min(2, "Source is required").max(100),
  destination: z.string().min(2, "Destination is required").max(100),
});

function createPassNumber() {
  const year = new Date().getFullYear();
  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `CP-${year}-${randomNumber}`;
}

function calculateValidity(passType: "Monthly" | "Quarterly" | "Yearly") {
  const validFrom = new Date();
  const validUntil = new Date(validFrom);

  if (passType === "Monthly") {
    validUntil.setMonth(validUntil.getMonth() + 1);
  }

  if (passType === "Quarterly") {
    validUntil.setMonth(validUntil.getMonth() + 3);
  }

  if (passType === "Yearly") {
    validUntil.setFullYear(validUntil.getFullYear() + 1);
  }

  return {
    validFrom,
    validUntil,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = busPassSchema.parse(body);

    const { validFrom, validUntil } = calculateValidity(
      validatedData.passType,
    );

    let passNumber = createPassNumber();

    while (
      await prisma.busPass.findUnique({
        where: {
          passNumber,
        },
      })
    ) {
      passNumber = createPassNumber();
    }

    const busPass = await prisma.busPass.create({
      data: {
        fullName: validatedData.fullName,
        email: validatedData.email,
        college: validatedData.college,
        passType: validatedData.passType,
        source: validatedData.source,
        destination: validatedData.destination,
        passNumber,
        validFrom,
        validUntil,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Digital bus pass created successfully.",
        busPass,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: error.issues[0]?.message ?? "Invalid form data.",
        },
        {
          status: 400,
        },
      );
    }

    console.error("Bus pass creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create the bus pass.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function GET() {
  try {
    const busPasses = await prisma.busPass.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
    });

    return NextResponse.json({
      success: true,
      busPasses,
    });
  } catch (error) {
    console.error("Bus pass retrieval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve bus passes.",
      },
      {
        status: 500,
      },
    );
  }
}