import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const TIME_ZONE = "Asia/Kolkata";

function getCurrentTimeInIndia() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? 0
  );

  return hour * 60 + minute;
}

function timeToMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number);

  return hour * 60 + minute;
}

function isWithinOpeningHours(openingTime: string, closingTime: string) {
  const currentMinutes = getCurrentTimeInIndia();
  const openingMinutes = timeToMinutes(openingTime);
  const closingMinutes = timeToMinutes(closingTime);

  // Normal schedule, e.g. 10:00 -> 23:00
  if (openingMinutes < closingMinutes) {
    return (
      currentMinutes >= openingMinutes &&
      currentMinutes < closingMinutes
    );
  }

  // Overnight schedule, e.g. 18:00 -> 02:00
  return (
    currentMinutes >= openingMinutes ||
    currentMinutes < closingMinutes
  );
}

async function getRestaurant() {
  let restaurant = await prisma.restaurant.findFirst();

  if (!restaurant) {
    restaurant = await prisma.restaurant.create({
      data: {
        name: "AL BARKA FOOD",
        openingTime: "10:00",
        closingTime: "23:00",
        isOpen: true,
        manualOverride: false,
      },
    });
  }

  return restaurant;
}

export async function GET() {
  try {
    const restaurant = await getRestaurant();

    const scheduledOpen = isWithinOpeningHours(
      restaurant.openingTime,
      restaurant.closingTime
    );

    // Manual override takes priority.
    const effectiveOpen = restaurant.manualOverride
      ? restaurant.isOpen
      : scheduledOpen;

    return NextResponse.json({
      isOpen: effectiveOpen,
      openingTime: restaurant.openingTime,
      closingTime: restaurant.closingTime,
      manualOverride: restaurant.manualOverride,
      name: restaurant.name,
    });
  } catch (error) {
    console.error("Restaurant status error:", error);

    return NextResponse.json(
      { error: "Failed to get restaurant status" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();

    if (typeof body.isOpen !== "boolean") {
      return NextResponse.json(
        { error: "isOpen must be a boolean" },
        { status: 400 }
      );
    }

    const restaurant = await getRestaurant();

    const updatedRestaurant = await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: {
        isOpen: body.isOpen,
        manualOverride: true,
      },
    });

    return NextResponse.json({
      isOpen: updatedRestaurant.isOpen,
      openingTime: updatedRestaurant.openingTime,
      closingTime: updatedRestaurant.closingTime,
      manualOverride: updatedRestaurant.manualOverride,
    });
  } catch (error) {
    console.error("Restaurant status update error:", error);

    return NextResponse.json(
      { error: "Failed to update restaurant status" },
      { status: 500 }
    );
  }
}