export const dynamic = 'force-dynamic';

import { getPrisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { createHash } from "crypto";
import { differenceInHours } from "date-fns";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    let operation = "getPrisma";

    try {
        if (!isSameOriginRequest(request)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const prisma = getPrisma();
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
        const encryptedIp = getEncryptedIP(ip ?? "127.0.0.1");

        operation = "views.findFirst";
        const lastUserView = await prisma.views.findFirst({
            where: {
                ip: encryptedIp
            }
        });

        let createView = true;
        if (lastUserView) {
            const lastUserViewDate = new Date(lastUserView.lastVisit);
            const currentDate = new Date();
            const hours = differenceInHours(currentDate, lastUserViewDate)
            if (hours < 1)
                createView = false;
        }

        if (createView) {
            operation = "views.upsert";
            await prisma.views.upsert({
                where: {
                    ip: encryptedIp
                },
                create: {
                    ip: encryptedIp,
                    views: 1
                },
                update: {
                    views: {
                        increment: 1
                    },
                    lastVisit: new Date()
                }
            })
        }
        else {
            operation = "views.update";
            await prisma.views.update({
                where: {
                    ip: encryptedIp
                },
                data: {
                    lastVisit: new Date()
                }
            })
        }

        operation = "views.aggregate";
        const views = await prisma.views.aggregate({
            _sum: {
                views: true
            }
        });
        const res = views._sum.views;
        return NextResponse.json({ views: res })
    }
    catch (error) {
        let code: string | undefined;
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            code = error.code;
        } else if (error instanceof Prisma.PrismaClientInitializationError) {
            code = error.errorCode;
        }

        console.error("GET /api/views failed", {
            operation,
            code,
            name: error instanceof Error ? error.name : undefined,
        });
        return NextResponse.json({ error: 'Error' }, { status: 500 });
    }
}

function getEncryptedIP(ip: string) {
    const hash = createHash('sha256');
    hash.update(ip);
    return hash.digest('hex');
}

function isSameOriginRequest(request: NextRequest) {
    const requestOrigin = request.nextUrl.origin;
    const originHeader = request.headers.get("origin");
    const refererHeader = request.headers.get("referer");

    if (originHeader) {
        return originHeader === requestOrigin;
    }

    if (refererHeader) {
        try {
            const refererOrigin = new URL(refererHeader).origin;
            return refererOrigin === requestOrigin;
        } catch {
            return false;
        }
    }

    return false;
}
