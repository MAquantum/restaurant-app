import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);
export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Email is required",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email
      .toLowerCase()
      .trim();

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    /*
     * Don't reveal whether an email exists.
     */
    if (!user) {
      return NextResponse.json({
        success: true,
        message:
          "If an account exists with this email, a password reset link has been generated.",
      });
    }

    /*
     * Invalidate existing unused tokens.
     */
    await prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        used: false,
      },
      data: {
        used: true,
      },
    });

    /*
     * Generate a secure random token.
     */
    const token = randomBytes(32).toString("hex");

    /*
     * Token expires after 30 minutes.
     */
    const expiresAt = new Date(
      Date.now() + 30 * 60 * 1000
    );

    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt,
      },
    });

    /*
     * Development reset URL.
     *
     * We'll connect a real email provider later.
     */
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    const resetUrl =
      `${baseUrl}/reset-password?token=${token}`;

    

      const { error: emailError } =
      await resend.emails.send({
        from:
          "AL BARKA FOOD <onboarding@resend.dev>",
        to: [user.email],
        subject: "Reset your Al Barka Food password",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 40px 20px;">
            <h1 style="color: #201A16;">
              Reset your password
            </h1>
    
            <p style="color: #4A4038;">
              Hi ${user.name},
            </p>
    
            <p style="color: #4A4038; line-height: 1.6;">
              We received a request to reset your
              Al Barka Food password.
            </p>
    
            <div style="margin: 30px 0;">
              <a
                href="${resetUrl}"
                style="
                  display: inline-block;
                  padding: 14px 24px;
                  background: #201A16;
                  color: #ffffff;
                  text-decoration: none;
                  border-radius: 10px;
                  font-weight: 600;
                "
              >
                Reset Password
              </a>
            </div>
    
            <p style="color: #777777; font-size: 14px;">
              This link will expire in 30 minutes.
            </p>
    
            <p style="color: #777777; font-size: 14px;">
              If you didn't request a password reset,
              you can safely ignore this email.
            </p>
    
            <p style="color: #201A16; margin-top: 30px;">
              Al Barka Food
            </p>
          </div>
        `,
      });
    
    if (emailError) {
      console.error(
        "Password reset email failed:",
        emailError
      );
    
      return NextResponse.json(
        {
          success: false,
          error:
            "Unable to send password reset email",
        },
        { status: 500 }
      );
    }





    return NextResponse.json({
      success: true,
      message:
        "If an account exists with this email, a password reset link has been generated.",
      
    });
  } catch (error) {
    console.error(
      "Forgot password error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong",
      },
      { status: 500 }
    );
  }
}