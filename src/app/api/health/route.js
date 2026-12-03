import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const result = await query(
      "SELECT NOW() AS server_time, current_database() AS database, version() AS pg_version"
    );
    const row = result.rows[0];

    return NextResponse.json({
      status: "ok",
      database: row.database,
      serverTime: row.server_time,
      pgVersion: row.pg_version,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error.message,
      },
      { status: 500 }
    );
  }
}
